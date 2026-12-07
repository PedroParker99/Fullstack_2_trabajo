/*
 * HistorialCompras.tsx — "MIS COMPRAS" EN EL PERFIL
 *
 * Muestra los pedidos del cliente, del más nuevo al más antiguo.
 * Tiene DOS componentes en el mismo archivo:
 *   - TarjetaPedido: un pedido. Al apretar "Ver detalle" pide a ms_pedido los
 *     productos de ese pedido y al catálogo sus nombres e imágenes.
 *   - HistorialCompras: la lista completa (es el que se exporta).
 */
import { useState } from 'react'

import type { Pedido } from '../../models/Pedido'
import type { DetallePedido } from '../../models/DetallePedido'
import type { Producto } from '../../models/Producto'

import { obtenerDetallesPedido } from '../../services/pedidoService'
import { obtenerProductosApi } from '../../services/productoApiService'

import { formatearPrecio } from '../../utils/formato'
import { colorEstadoPedido } from '../../utils/estadoPedido'
import { obtenerMensajeError } from '../../utils/errores'

interface HistorialComprasProps {
  pedidos: Pedido[]
  cargando: boolean
  error: string | null
}

// Un solo pedido. Cada tarjeta tiene su propio estado (abierta/cerrada, cargando...).
function TarjetaPedido({ pedido }: { pedido: Pedido }) {

  const [abierto, setAbierto] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // null = todavía no se han pedido los detalles (así no los pido dos veces).
  const [detalles, setDetalles] =
    useState<DetallePedido[] | null>(null)

  const [productos, setProductos] =
    useState<Producto[]>([])

  // Si está abierto lo cierra; si no, lo abre y (solo la primera vez) carga el detalle.
  const abrirDetalle = async () => {

    if (abierto) {
      setAbierto(false)
      return
    }

    setAbierto(true)

    if (detalles !== null || cargando) return

    setCargando(true)
    setError(null)

    try {

      const detallesPedido =
        await obtenerDetallesPedido(pedido.id)

      const catalogo = await obtenerProductosApi()
        .catch(() => [] as Producto[])

      setDetalles(detallesPedido)
      setProductos(catalogo)

    } catch (e) {

      setError(obtenerMensajeError(e))

    } finally {

      setCargando(false)

    }
  }

  return (
    <article className="card historial-pedido border rounded-4 mb-4">

      {/* ENCABEZADO DEL PEDIDO */}
      <div className="card-body p-4">

        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">

          <div>
            <h5 className="fw-bold mb-1">
              Pedido #{pedido.id}
            </h5>

            <small className="text-muted">
              {new Date(pedido.fechaPedido).toLocaleString('es-CL')}
            </small>
          </div>

          <span className={`badge ${colorEstadoPedido(pedido.estado)}`}>
            {pedido.estado.replace(/_/g, ' ')}
          </span>

        </div>

        {/* DIRECCIÓN DE ENTREGA */}
        <p className="small text-muted mb-3">
          <i className="bi bi-geo-alt me-2"></i>
          {pedido.direccionEntrega}
        </p>

        {/* TOTAL DEL PEDIDO */}
        <div className="d-flex justify-content-between align-items-center mb-3">

          <span className="fw-semibold">
            Total del pedido
          </span>

          <strong className="fs-4 text-rosa">
            {formatearPrecio(pedido.total)}
          </strong>

        </div>

        {/* BOTÓN DETALLES */}
        <button
          type="button"
          className="btn btn-outline-secondary w-100"
          aria-expanded={abierto}
          onClick={abrirDetalle}
        >

          <i className="bi bi-box-seam me-2"></i>

          {abierto
            ? 'Ocultar detalle'
            : 'Ver productos comprados'}

          <i
            className={`bi ${
              abierto ? 'bi-chevron-up' : 'bi-chevron-down'
            } ms-2`}
          ></i>

        </button>

        {/* DETALLE DEL PEDIDO */}
        {abierto && (
          <div className="historial-detalle border-top mt-4 pt-4">

            <h6 className="fw-bold mb-3">
              Productos del pedido
            </h6>

            {cargando && (
              <div className="text-center py-3">
                <div
                  className="spinner-border text-rosa"
                  role="status"
                />
                <p className="text-muted small mt-2">
                  Cargando productos...
                </p>
              </div>
            )}

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            {detalles?.length === 0 && (
              <p className="text-muted">
                Este pedido no tiene productos registrados.
              </p>
            )}

            {detalles?.map((detalle, indice) => {

              const producto = productos.find(
                (p) => p.id === detalle.productoId
              )

              return (
                <div
                  key={`${detalle.productoId}-${indice}`}
                  className="d-flex align-items-start gap-3 border-bottom pb-3 mb-3"
                >

                  {/* IMAGEN */}
                  <img
                    src={
                      producto?.imagen ??
                      '/img/Villa_del_Globo_Mark.avif'
                    }
                    alt={
                      producto?.nombre ??
                      `Producto ${detalle.productoId}`
                    }
                    width={80}
                    height={80}
                    className="rounded border object-fit-cover"
                  />

                  {/* INFORMACIÓN */}
                  <div className="flex-grow-1">

                    <h6 className="fw-bold mb-2">
                      {producto?.nombre ??
                        `Producto #${detalle.productoId}`}
                    </h6>

                    <p className="small text-muted mb-1">
                      Cantidad: {detalle.cantidad}
                    </p>

                    <p className="small text-muted mb-1">
                      Precio unitario:{' '}
                      {formatearPrecio(detalle.precioUnitario)}
                    </p>

                    <p className="fw-bold text-rosa mb-0">
                      Subtotal:{' '}
                      {formatearPrecio(detalle.subtotal)}
                    </p>

                  </div>

                </div>
              )
            })}

            {/* RESUMEN ECONÓMICO */}
            {detalles !== null && detalles.length > 0 && (
              <div className="bg-light rounded-3 p-3 mt-3">

                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal</span>

                  <strong>
                    {formatearPrecio(
                      detalles.reduce(
                        (total, detalle) =>
                          total + detalle.subtotal,
                        0
                      )
                    )}
                  </strong>
                </div>

                {!!pedido.descuento && (
                  <div className="d-flex justify-content-between text-success mb-2">

                    <span>
                      Descuento ({pedido.codigoCupon})
                    </span>

                    <strong>
                      −{formatearPrecio(pedido.descuento)}
                    </strong>

                  </div>
                )}

                <hr />

                <div className="d-flex justify-content-between align-items-center">

                  <span className="fw-bold">
                    Total del pedido
                  </span>

                  <strong className="fs-4 text-rosa">
                    {formatearPrecio(pedido.total)}
                  </strong>

                </div>

              </div>
            )}

          </div>
        )}

      </div>

    </article>
  )
}

// Lista completa de pedidos. Recibe los datos ya cargados desde Perfil.
function HistorialCompras({
  pedidos,
  cargando,
  error
}: HistorialComprasProps) {

  // Ordeno por fecha, del más reciente al más antiguo (getTime da la fecha como número).
  const pedidosOrdenados = [...pedidos].sort(
    (a, b) =>
      new Date(b.fechaPedido).getTime() -
      new Date(a.fechaPedido).getTime()
  )

  return (
    <section className="historial-compras">

      <h3 className="fw-bold mb-1">
        Mis compras
      </h3>

      <p className="text-muted mb-4">
        Consulta tus pedidos y los productos que has comprado.
      </p>

      {cargando && (
        <div className="text-center py-4">
          <div
            className="spinner-border text-rosa"
            role="status"
          />

          <p className="text-muted mt-2">
            Cargando tus compras...
          </p>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {!cargando && !error && pedidos.length === 0 && (
        <div className="text-center py-5">

          <i className="bi bi-bag fs-1 text-muted"></i>

          <h5 className="fw-bold mt-3">
            Todavía no tienes compras
          </h5>

          <p className="text-muted">
            Tus próximos pedidos aparecerán aquí.
          </p>

        </div>
      )}

      {pedidosOrdenados.map((pedido) => (
        <TarjetaPedido
          key={pedido.id}
          pedido={pedido}
        />
      ))}

    </section>
  )
}

export default HistorialCompras