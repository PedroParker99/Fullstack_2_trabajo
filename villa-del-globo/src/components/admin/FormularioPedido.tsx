/*
 * FormularioPedido.tsx — EL ADMIN INGRESA UN PEDIDO A MANO
 *
 * Pasos que sigue el admin en este formulario:
 *   1. Elige el cliente -> se cargan sus direcciones desde ms_direccion.
 *   2. Elige (o agrega) una dirección de entrega.
 *   3. Agrega productos con su cantidad (se arma una lista de "líneas").
 *   4. Opcional: aplica un cupón (reutiliza CampoCupon del checkout).
 *   5. Marca si el cliente ya pagó y aprieta "Crear pedido".
 * Al final llama a onGuardar() (de SeccionPedidos), que hace el POST a ms_pedido.
 */
import { useState } from 'react'
import type { Cupon } from '../../models/Cupon'
import type { Direccion } from '../../models/Direccion'
import type { ItemCarrito } from '../../models/ItemCarrito'
import type { ProductoApi } from '../../models/ProductoApi'
import type { Usuario } from '../../models/Usuario'
import { calcularDescuento } from '../../services/cuponService'
import { crearDireccion, direccionVacia, obtenerDireccionesUsuario } from '../../services/direccionService'
import type { DatosDireccion } from '../../services/direccionService'
import { convertirProducto } from '../../services/productoApiService'
import { textoUbicacion } from '../../services/ubicacionService'
import { obtenerMensajeError } from '../../utils/errores'
import { formatearPrecio } from '../../utils/formato'
import CampoCupon from '../checkout/CampoCupon'
import FormularioDireccion from '../perfil/FormularioDireccion'

// Lo que el Formulario le entrega a SeccionPedidos para crear el pedido
// Este "contrato" dice qué datos le entrega el formulario a SeccionPedidos.
export interface DatosPedidoManual {
  usuarioId: number
  direccionId: number
  items: ItemCarrito[]
  codigoCupon?: string
  pagado: boolean // si es true, el pedido queda CONFIRMADO al tiro
}

interface FormularioPedidoProps {
  clientes: Usuario[]
  productos: ProductoApi[]
  guardando: boolean
  onGuardar: (datos: DatosPedidoManual) => void
}

// Una línea = un producto elegido + la cantidad.
interface Linea {
  productoId: number
  cantidad: number
}

// Formulario para que el admin ingrese un pedido a mano
// (por ejemplo, un cliente que compró por teléfono o en la tienda física).
// Reutilicé componentes que ya existían: el campo de cupón del checkout
// y el formulario de dirección del perfil.
// Ojo: esos dos componentes ya son <form>, y en HTML no se puede poner un <form>
// dentro de otro. Por eso aquí el contenedor es un <div> y el botón final
// llama a crear() con onClick, en vez de usar onSubmit.
function FormularioPedido({ clientes, productos, guardando, onGuardar }: FormularioPedidoProps) {
  const [clienteId, setClienteId] = useState<number | null>(null)
  const [direcciones, setDirecciones] = useState<Direccion[]>([])
  const [direccionId, setDireccionId] = useState<number | null>(null)
  const [cargandoDirecciones, setCargandoDirecciones] = useState(false)
  const [agregandoDireccion, setAgregandoDireccion] = useState(false)

  const [lineas, setLineas] = useState<Linea[]>([])
  const [productoElegido, setProductoElegido] = useState<number | ''>('')
  const [cantidad, setCantidad] = useState(1)

  const [cupon, setCupon] = useState<Cupon | null>(null)
  const [pagado, setPagado] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const productoPorId = (id: number) => productos.find((p) => p.id === id)

  // Valores derivados (se calculan solos en cada render)
  const subtotal = lineas.reduce((suma, l) => suma + (productoPorId(l.productoId)?.precio ?? 0) * l.cantidad, 0)
  const descuento = cupon ? calcularDescuento(subtotal, cupon.descuento) : 0

  // Al elegir un cliente, traigo sus direcciones desde ms_direccion
  const elegirCliente = async (id: number | null) => {
    setClienteId(id)
    setDirecciones([])
    setDireccionId(null)
    setAgregandoDireccion(false)
    if (id === null) return

    setCargandoDirecciones(true)
    try {
      const lista = await obtenerDireccionesUsuario(id)
      setDirecciones(lista)
      // Dejo marcada la predeterminada (o la primera)
      setDireccionId((lista.find((d) => d.predeterminada) ?? lista[0])?.id ?? null)
    } catch (e) {
      setError(obtenerMensajeError(e))
    } finally {
      setCargandoDirecciones(false)
    }
  }

  // Si el cliente no tiene dirección, el admin se la puede agregar aquí mismo
  const guardarDireccion = async (datos: DatosDireccion) => {
    if (clienteId === null) return
    try {
      const nueva = await crearDireccion(clienteId, datos)
      setDirecciones((actuales) => [...actuales, nueva])
      setDireccionId(nueva.id)
      setAgregandoDireccion(false)
    } catch (e) {
      setError(obtenerMensajeError(e))
    }
  }

  // Agrega un producto a la lista (si ya estaba, le suma la cantidad)
  const agregarLinea = () => {
    if (productoElegido === '' || cantidad < 1) return
    setLineas((actuales) => {
      const existe = actuales.find((l) => l.productoId === productoElegido)
      return existe
        ? actuales.map((l) => (l.productoId === productoElegido ? { ...l, cantidad: l.cantidad + cantidad } : l))
        : [...actuales, { productoId: productoElegido, cantidad }]
    })
    setProductoElegido('')
    setCantidad(1)
  }

  // Saca un producto de la lista (filter deja todos menos ese).
  const quitarLinea = (productoId: number) => {
    setLineas((actuales) => actuales.filter((l) => l.productoId !== productoId))
  }

  // Se ejecuta con el botón final: revisa que esté todo y arma los datos del pedido.
  const crear = () => {
    if (clienteId === null) return setError('Elige un cliente.')
    if (direccionId === null) return setError('El pedido necesita una dirección de entrega.')
    if (lineas.length === 0) return setError('Agrega al menos un producto.')

    setError(null)
    // pedidoService.crearPedido trabaja con ItemCarrito (igual que el checkout),
    // así que convierto cada línea a ese formato
    const items: ItemCarrito[] = lineas.map((l) => ({
      producto: convertirProducto(productoPorId(l.productoId)!),
      cantidad: l.cantidad,
    }))
    onGuardar({ usuarioId: clienteId, direccionId, items, codigoCupon: cupon?.codigo, pagado })
  }

  return (
    <div className="card border-0 shadow-sm p-4 mb-4">
      <h5 className="fw-bold mb-3">Nuevo pedido</h5>

      {/* 1. Cliente */}
      <label htmlFor="pedCliente" className="form-label small fw-semibold">1. Cliente</label>
      <select id="pedCliente" className="form-select mb-3" value={clienteId ?? ''}
        onChange={(e) => elegirCliente(e.target.value ? Number(e.target.value) : null)}>
        <option value="">Selecciona un cliente</option>
        {clientes.map((c) => (
          <option key={c.id} value={c.id}>{c.nombre} {c.apellido} ({c.correo})</option>
        ))}
      </select>

      {/* 2. Dirección de entrega */}
      {clienteId !== null && (
        <div className="mb-3">
          <span className="form-label small fw-semibold d-block">2. Dirección de entrega</span>
          {cargandoDirecciones && <div className="spinner-border spinner-border-sm text-rosa"></div>}
          {!cargandoDirecciones && direcciones.length === 0 && !agregandoDireccion && (
            <p className="small text-muted mb-2">Este cliente no tiene direcciones registradas.</p>
          )}
          {direcciones.map((d) => (
            <div key={d.id} className="form-check">
              <input className="form-check-input" type="radio" name="pedDireccion" id={`pedDir-${d.id}`}
                checked={direccionId === d.id} onChange={() => setDireccionId(d.id)} />
              <label className="form-check-label small" htmlFor={`pedDir-${d.id}`}>
                {d.calle} {d.numero}{d.departamento ? `, ${d.departamento}` : ''} · {textoUbicacion(d.comuna, d.ciudad, d.region)}
              </label>
            </div>
          ))}
          {agregandoDireccion ? (
            <div className="mt-2">
              <FormularioDireccion inicial={direccionVacia} guardando={false}
                onGuardar={guardarDireccion} onCancelar={() => setAgregandoDireccion(false)} />
            </div>
          ) : (
            <button type="button" className="btn btn-sm btn-link px-0" onClick={() => setAgregandoDireccion(true)}>
              <i className="bi bi-plus-lg me-1"></i>Agregar dirección para este cliente
            </button>
          )}
        </div>
      )}

      {/* 3. Productos */}
      <span className="form-label small fw-semibold d-block">3. Productos</span>
      <div className="row g-2 mb-2">
        <div className="col-md-7">
          <select aria-label="Producto" className="form-select" value={productoElegido}
            onChange={(e) => setProductoElegido(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Selecciona un producto</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                {p.nombre} · {formatearPrecio(p.precio)} {p.stock <= 0 ? '(agotado)' : `(stock ${p.stock})`}
              </option>
            ))}
          </select>
        </div>
        <div className="col-6 col-md-2">
          <input aria-label="Cantidad" type="number" min={1} className="form-control" value={cantidad}
            onChange={(e) => setCantidad(Number(e.target.value))} />
        </div>
        <div className="col-6 col-md-3">
          <button type="button" className="btn btn-outline-dark w-100" onClick={agregarLinea}
            disabled={productoElegido === ''}>
            <i className="bi bi-plus-lg me-1"></i>Agregar
          </button>
        </div>
      </div>

      {lineas.length > 0 && (
        <table className="table table-sm align-middle mb-3">
          <tbody>
            {lineas.map((l) => {
              const p = productoPorId(l.productoId)
              return (
                <tr key={l.productoId}>
                  <td>{p?.nombre} × {l.cantidad}</td>
                  <td className="text-end">{formatearPrecio((p?.precio ?? 0) * l.cantidad)}</td>
                  <td className="text-end" style={{ width: '40px' }}>
                    <button type="button" className="btn btn-sm btn-link text-danger p-0"
                      onClick={() => quitarLinea(l.productoId)} aria-label="Quitar producto">
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {/* 4. Cupón (opcional) y total */}
      <div className="row g-3 align-items-end">
        <div className="col-md-6">
          <CampoCupon cupon={cupon} onAplicar={setCupon} onQuitar={() => setCupon(null)} />
        </div>
        <div className="col-md-6 text-md-end mb-3">
          <div className="small">Subtotal: {formatearPrecio(subtotal)}</div>
          {cupon && <div className="small text-success">Descuento: −{formatearPrecio(descuento)}</div>}
          <div className="fw-bold fs-5">Total: {formatearPrecio(subtotal - descuento)}</div>
        </div>
      </div>

      <div className="form-check mb-3">
        <input className="form-check-input" type="checkbox" id="pedPagado"
          checked={pagado} onChange={(e) => setPagado(e.target.checked)} />
        <label className="form-check-label small" htmlFor="pedPagado">
          El cliente ya pagó (el pedido queda CONFIRMADO; si no, queda PENDIENTE)
        </label>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div>
        <button type="button" className="btn btn-rosa" disabled={guardando} onClick={crear}>
          {guardando ? 'Creando pedido...' : 'Crear pedido'}
        </button>
      </div>
    </div>
  )
}

export default FormularioPedido
