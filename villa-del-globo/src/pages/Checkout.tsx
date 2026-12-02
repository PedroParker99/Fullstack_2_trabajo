import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { useCarrito } from '../hooks/useCarrito'
import { useDatosApi } from '../hooks/useDatosApi'
import { useSesion } from '../hooks/useSesion'
import CampoCupon from '../components/checkout/CampoCupon'
import FormularioPago from '../components/checkout/FormularioPago'
import type { Cupon } from '../models/Cupon'
import type { Pedido } from '../models/Pedido'
import { calcularDescuento } from '../services/cuponService'
import { obtenerDireccionesUsuario } from '../services/direccionService'
import { crearPedido, pagarPedido } from '../services/pedidoService'
import type { DatosPago } from '../services/pedidoService'
import { obtenerMensajeError } from '../utils/errores'
import { formatearPrecio } from '../utils/formato'
import { textoUbicacion } from '../services/ubicacionService'

function Checkout() {
  const { items, total, vaciar } = useCarrito()
  const { usuario } = useSesion()
  const usuarioId = usuario?.id ?? null

  // useCallback: la función solo cambia si cambia el usuario,
  // así useDatosApi no vuelve a pedir las direcciones en cada render.
  const cargarDirecciones = useCallback(
    () => (usuarioId ? obtenerDireccionesUsuario(usuarioId) : Promise.resolve([])),
    [usuarioId]
  )
  const direcciones = useDatosApi(cargarDirecciones, [])

  const [direccionElegida, setDireccionElegida] = useState<number | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cupon, setCupon] = useState<Cupon | null>(null)

  // La compra ahora tiene 2 pasos:
  // 1) se crea el pedido (queda PENDIENTE, esperando el pago)
  // 2) se paga: el backend lo deja CONFIRMADO (aprobado) o CANCELADO (rechazado)
  const [pedidoCreado, setPedidoCreado] = useState<Pedido | null>(null)
  const [pedidoPagado, setPedidoPagado] = useState<Pedido | null>(null)

  // Valores derivados: se recalculan solos si cambia el carrito o el cupón.
  const descuento = cupon ? calcularDescuento(total, cupon.descuento) : 0
  const totalConDescuento = total - descuento

  // Si el usuario aún no elige, se usa la dirección predeterminada (o la primera).
  const predeterminada = direcciones.datos.find((d) => d.predeterminada) ?? direcciones.datos[0]
  const direccionId = direccionElegida ?? predeterminada?.id ?? null

  const confirmarPedido = async () => {
    if (direccionId === null || usuarioId === null) return

    setEnviando(true)
    setError(null)

    try {
      // El cupón se envía con el pedido: ms_pedido lo vuelve a validar y calcula el monto final.
      const pedido = await crearPedido(usuarioId, direccionId, items, cupon?.codigo)
      // Todavía NO vacío el carrito: primero hay que ver si el pago se aprueba
      setPedidoCreado(pedido)
    } catch (e) {
      setError(obtenerMensajeError(e))
    } finally {
      setEnviando(false)
    }
  }

  const pagar = async (datos: DatosPago) => {
    if (!pedidoCreado) return

    setEnviando(true)
    setError(null)

    try {
      const resultado = await pagarPedido(pedidoCreado.id, datos)
      setPedidoPagado(resultado)
      // Solo si el pago se aprobó se vacía el carrito
      if (resultado.estado === 'CONFIRMADO') vaciar()
    } catch (e) {
      setError(obtenerMensajeError(e))
    } finally {
      setEnviando(false)
    }
  }

  // Si el pago se rechazó, vuelvo al resumen para intentar otra vez
  // (el carrito sigue igual porque no lo vacié)
  const intentarDeNuevo = () => {
    setPedidoCreado(null)
    setPedidoPagado(null)
    setError(null)
  }

  // 1a) Pago aprobado: comprobante
  if (pedidoPagado?.estado === 'CONFIRMADO') {
    return (
      <main className="container py-5">
        <div className="bg-white rounded-4 shadow-sm p-5 text-center">
          <i className="bi bi-check-circle-fill text-success display-4"></i>
          <h1 className="fw-bold mt-3">¡Pago aprobado! Pedido #{pedidoPagado.id} confirmado 🎈</h1>
          {!!pedidoPagado.descuento && (
            <p className="text-success mb-1">
              Descuento {pedidoPagado.codigoCupon}: −{formatearPrecio(pedidoPagado.descuento)}
            </p>
          )}
          <p className="text-muted mb-1">Total pagado: {formatearPrecio(pedidoPagado.total)}</p>
          <p className="text-muted">Se enviará a: {pedidoPagado.direccionEntrega}</p>
          <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mt-3">
            <Link to="/perfil" className="btn btn-outline-secondary">
              Ver mis compras
            </Link>
            <Link to="/coleccion" className="btn btn-rosa">
              Seguir comprando
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // 1b) Pago rechazado: el pedido quedó cancelado
  if (pedidoPagado?.estado === 'CANCELADO') {
    return (
      <main className="container py-5">
        <div className="bg-white rounded-4 shadow-sm p-5 text-center">
          <i className="bi bi-x-circle-fill text-danger display-4"></i>
          <h1 className="fw-bold mt-3">Pago rechazado</h1>
          <p className="text-muted">
            El banco rechazó la tarjeta, así que el pedido #{pedidoPagado.id} quedó anulado.
            <br />
            No se hizo ningún cobro y tu carrito sigue guardado.
          </p>
          <button type="button" className="btn btn-rosa mt-2" onClick={intentarDeNuevo}>
            Intentar de nuevo
          </button>
        </div>
      </main>
    )
  }

  // 1c) Pedido creado, falta pagar
  if (pedidoCreado) {
    return (
      <FormularioPago pedido={pedidoCreado} procesando={enviando} error={error} onPagar={pagar} />
    )
  }

  // 2) Carrito vacío
  if (items.length === 0) {
    return (
      <main className="container py-5">
        <div className="bg-white rounded-4 shadow-sm p-5 text-center">
          <i className="bi bi-bag fs-1 text-muted"></i>
          <h1 className="fw-bold mt-3">Tu carrito está vacío</h1>
          <Link to="/coleccion" className="btn btn-rosa mt-3">
            Ver colección
          </Link>
        </div>
      </main>
    )
  }

  // 3) Sin sesión: hay que ingresar para comprar
  if (!usuario) {
    return (
      <main className="container py-5">
        <div className="bg-white rounded-4 shadow-sm p-5 text-center">
          <i className="bi bi-person-lock fs-1 text-muted"></i>
          <h1 className="fw-bold mt-3">Inicia sesión para comprar</h1>
          <p className="text-muted">Tu carrito se mantiene guardado.</p>
          <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mt-3">
            <Link to="/ingresar" className="btn btn-rosa">
              Iniciar sesión
            </Link>
            <Link to="/registro" className="btn btn-outline-secondary">
              Crear cuenta
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // 4) Formulario de compra
  return (
    <main className="container py-5">
      <div className="bg-white rounded-4 shadow-sm p-4">
        <h1 className="fw-bold mb-4">Finalizar compra</h1>

        <div className="row g-4">
          {/* Dirección de entrega (ms_direccion) */}
          <section className="col-lg-7">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-geo-alt me-2"></i>
              Dirección de entrega
            </h5>

            {direcciones.cargando && (
              <div className="spinner-border text-rosa" role="status"></div>
            )}

            {direcciones.error && (
              <div className="alert alert-danger">{direcciones.error}</div>
            )}

            {!direcciones.cargando && !direcciones.error && direcciones.datos.length === 0 && (
              <p className="text-muted">No tienes direcciones registradas.</p>
            )}

            {direcciones.datos.map((d) => (
              <label
                key={d.id}
                className={`card p-3 mb-3 ${direccionId === d.id ? 'border-rosa border-2' : ''}`}
                htmlFor={`direccion-${d.id}`}
              >
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="direccion"
                    id={`direccion-${d.id}`}
                    checked={direccionId === d.id}
                    onChange={() => setDireccionElegida(d.id)}
                  />
                  <span className="fw-semibold">
                    {d.calle} {d.numero}
                    {d.departamento ? `, ${d.departamento}` : ''}
                  </span>
                  {d.predeterminada && (
                    <span className="badge bg-rosa ms-2">Predeterminada</span>
                  )}
                  <div className="small text-muted">
                    {textoUbicacion(d.comuna, d.ciudad, d.region)}
                  </div>
                </div>
              </label>
            ))}
          </section>

          {/* Resumen del carrito */}
          <section className="col-lg-5">
            <div className="border rounded-4 p-4">
              <h5 className="fw-bold mb-3">Resumen del pedido</h5>

              <ul className="list-unstyled mb-3">
                {items.map(({ producto, cantidad }) => (
                  <li key={producto.id} className="d-flex justify-content-between small mb-2">
                    <span>
                      {producto.nombre} × {cantidad}
                    </span>
                    <span>{formatearPrecio(producto.precio * cantidad)}</span>
                  </li>
                ))}
              </ul>

              <CampoCupon cupon={cupon} onAplicar={setCupon} onQuitar={() => setCupon(null)} />

              <div className="border-top pt-3">
                <div className="d-flex justify-content-between small">
                  <span>Subtotal</span>
                  <span>{formatearPrecio(total)}</span>
                </div>
                {cupon && (
                  <div className="d-flex justify-content-between small text-success">
                    <span>Descuento ({cupon.codigo})</span>
                    <span>−{formatearPrecio(descuento)}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between mt-2">
                  <span className="fw-semibold">Total</span>
                  <strong className="fs-5">{formatearPrecio(totalConDescuento)}</strong>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger mt-3 mb-0" role="alert">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </div>
              )}

              <button
                type="button"
                className="btn btn-rosa w-100 mt-3"
                disabled={direccionId === null || enviando}
                onClick={confirmarPedido}
              >
                {enviando ? 'Creando pedido...' : 'Continuar al pago'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default Checkout