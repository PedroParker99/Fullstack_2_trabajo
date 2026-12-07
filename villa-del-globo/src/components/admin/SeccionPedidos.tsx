/*
 * SeccionPedidos.tsx — ADMINISTRACIÓN DE PEDIDOS
 *
 * ADMIN: crear, consultar, cambiar estados y eliminar.
 * VENDEDOR: consultar pedidos y sus detalles.
 */

import { Fragment, useCallback, useState } from 'react'
import { useDatosApi } from '../../hooks/useDatosApi'
import type { DetallePedido } from '../../models/DetallePedido'
import type { Pedido } from '../../models/Pedido'
import type { Usuario } from '../../models/Usuario'

import {
  cambiarEstadoPedido,
  crearPedido,
  eliminarPedido,
  obtenerDetallesPedido,
  obtenerPedidos,
} from '../../services/pedidoService'

import { obtenerProductosBackend } from '../../services/productoApiService'
import { obtenerUsuarios } from '../../services/usuarioService'
import { obtenerMensajeError } from '../../utils/errores'
import { formatearPrecio } from '../../utils/formato'
import { colorEstadoPedido } from '../../utils/estadoPedido'
import EncabezadoSeccion from './EncabezadoSeccion'
import FormularioPedido from './FormularioPedido'
import type { DatosPedidoManual } from './FormularioPedido'

function SeccionPedidos({
  soloLectura = false,
}: {
  soloLectura?: boolean
}) {

  const pedidos = useDatosApi(obtenerPedidos, [])

  // Solo el administrador puede consultar todos los usuarios.
  const cargarUsuarios = useCallback(
    (): Promise<Usuario[]> =>
      soloLectura
        ? Promise.resolve([])
        : obtenerUsuarios(),
    [soloLectura]
  )

  const usuarios = useDatosApi(cargarUsuarios, [])
  const productos = useDatosApi(obtenerProductosBackend, [])

  const [abierto, setAbierto] =
    useState<number | null>(null)

  const [detalles, setDetalles] =
    useState<DetallePedido[]>([])

  const [mensaje, setMensaje] = useState<{
    tipo: 'success' | 'danger'
    texto: string
  } | null>(null)

  const [formularioAbierto, setFormularioAbierto] =
    useState(false)

  const [guardando, setGuardando] = useState(false)

  // CREAR PEDIDO — SOLO ADMIN.
  const crear = async (datos: DatosPedidoManual) => {

    if (soloLectura || guardando) return

    setGuardando(true)
    setMensaje(null)

    try {

      const pedido = await crearPedido(
        datos.usuarioId,
        datos.direccionId,
        datos.items,
        datos.codigoCupon
      )

      if (datos.pagado) {

        await cambiarEstadoPedido(
          pedido.id,
          'CONFIRMADO'
        )

      }

      setMensaje({
        tipo: 'success',
        texto: `Pedido #${pedido.id} creado para ${
          nombreCliente(datos.usuarioId)
        } por ${formatearPrecio(pedido.total)}.`,
      })

      setFormularioAbierto(false)

      pedidos.recargar()
      productos.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  // Obtener nombre del cliente.
  const nombreCliente = (usuarioId: number) => {

    if (soloLectura) {
      return `Usuario #${usuarioId}`
    }

    const u = usuarios.datos.find(
      (x) => x.id === usuarioId
    )

    return u
      ? `${u.nombre} ${u.apellido}`
      : `Usuario #${usuarioId}`
  }

  // Obtener nombre del producto.
  const nombreProducto = (productoId: number) =>
    productos.datos.find(
      (p) => p.id === productoId
    )?.nombre ?? `Producto #${productoId}`

  // VER DETALLE — ADMIN Y VENDEDOR.
  const verDetalle = async (pedido: Pedido) => {

    if (guardando) return

    setMensaje(null)

    if (abierto === pedido.id) {

      setAbierto(null)
      setDetalles([])
      return

    }

    setGuardando(true)

    try {

      setDetalles(
        await obtenerDetallesPedido(pedido.id)
      )

      setAbierto(pedido.id)

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  // CAMBIAR ESTADO — SOLO ADMIN.
  const cambiarEstado = async (
    pedido: Pedido,
    estado: string
  ) => {

    if (
      soloLectura ||
      guardando ||
      formularioAbierto
    ) return

    if (estado === 'CANCELADO') {

      const confirmado = window.confirm(
        `¿Deseas cancelar el pedido #${pedido.id}?\n\n` +
        'Se devolverá el stock y el uso del cupón, si corresponde.'
      )

      if (!confirmado) return
    }

    setGuardando(true)
    setMensaje(null)

    try {

      await cambiarEstadoPedido(
        pedido.id,
        estado
      )

      setMensaje({
        tipo: 'success',
        texto: `Pedido #${pedido.id} actualizado a ${estado}.`,
      })

      pedidos.recargar()
      productos.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  // ELIMINAR PEDIDO CANCELADO — SOLO ADMIN.
  const eliminar = async (pedido: Pedido) => {

    if (
      soloLectura ||
      guardando ||
      formularioAbierto
    ) return

    if (pedido.estado !== 'CANCELADO') {

      setMensaje({
        tipo: 'danger',
        texto: 'Solo se pueden eliminar pedidos cancelados.',
      })

      return
    }

    const confirmado = window.confirm(
      `¿Deseas eliminar definitivamente el pedido #${pedido.id}?\n\n` +
      'Esta acción no se puede deshacer.'
    )

    if (!confirmado) return

    setGuardando(true)
    setMensaje(null)

    try {

      await eliminarPedido(pedido.id)

      if (abierto === pedido.id) {

        setAbierto(null)
        setDetalles([])

      }

      setMensaje({
        tipo: 'success',
        texto: `Pedido #${pedido.id} eliminado correctamente.`,
      })

      pedidos.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  const cargando =
    pedidos.cargando ||
    (!soloLectura && usuarios.cargando)

  const error =
    pedidos.error ??
    (soloLectura ? null : usuarios.error)

  return (
    <>

      {/* ENCABEZADO SEGÚN EL ROL */}

      {soloLectura ? (

        <div className="mb-4">

          <h3 className="fw-bold">
            Pedidos
          </h3>

          <p className="text-muted">
            Consulta los pedidos y sus estados.
          </p>

          <span className="badge bg-secondary">
            <i className="bi bi-eye me-1"></i>
            Solo lectura
          </span>

        </div>

      ) : (

        <EncabezadoSeccion
          titulo="Pedidos"
          descripcion="Administra los pedidos y estados de compra de la tienda."
          textoBoton="Nuevo pedido"
          formularioAbierto={formularioAbierto}
          onAlternar={() => {
            if (!guardando) {
              setFormularioAbierto(
                (abierto) => !abierto
              )
            }
          }}
        />

      )}

      {/* FORMULARIO EXCLUSIVO DEL ADMIN */}

      {!soloLectura && formularioAbierto && (

        <FormularioPedido
          clientes={usuarios.datos.filter(
            (u) => u.rol === 'CLIENTE'
          )}
          productos={productos.datos}
          guardando={guardando}
          onGuardar={crear}
        />

      )}

      {/* MENSAJES */}

      {mensaje && (

        <div
          className={`alert alert-${mensaje.tipo}`}
          role="alert"
        >
          {mensaje.texto}
        </div>

      )}

      {error && (

        <div className="alert alert-danger" role="alert">
          {error}
        </div>

      )}

      {cargando && (

        <div className="text-center py-5">

          <div
            className="spinner-border text-rosa"
            role="status"
          />

          <p className="text-muted mt-3">
            Cargando pedidos...
          </p>

        </div>

      )}

      {/* TABLA DE PEDIDOS */}

      {!cargando && !error && (

        <div className="card border-0 shadow-sm">

          <div className="table-responsive">

            <table className="table table-hover align-middle mb-0">

              <thead className="table-light">

                <tr>
                  <th>N° Pedido</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>

                  <th className="text-end pe-3">
                    {soloLectura ? 'Detalle' : 'Acciones'}
                  </th>
                </tr>

              </thead>

              <tbody>

                {pedidos.datos.map((p) => {

                  // Todas las acciones de escritura
                  // están reservadas al administrador.

                  const puedeEnviar =
                    !soloLectura &&
                    [
                      'PENDIENTE',
                      'CONFIRMADO',
                      'EN_PREPARACION',
                    ].includes(p.estado)

                  const puedeEntregar =
                    !soloLectura &&
                    p.estado === 'ENVIADO'

                  const puedeCancelar =
                    puedeEnviar

                  const puedeEliminar =
                    !soloLectura &&
                    p.estado === 'CANCELADO'

                  return (

                    <Fragment key={p.id}>

                      <tr>

                        <td className="fw-semibold">
                          #{p.id}
                        </td>

                        <td>
                          {nombreCliente(p.usuarioId)}
                        </td>

                        <td>
                          {new Date(
                            p.fechaPedido
                          ).toLocaleString('es-CL')}
                        </td>

                        <td>
                          {formatearPrecio(p.total)}
                        </td>

                        <td>

                          <span
                            className={`badge ${colorEstadoPedido(
                              p.estado
                            )}`}
                          >
                            {p.estado}
                          </span>

                        </td>

                        <td className="text-end pe-3">

                          {soloLectura ? (

                            /* VENDEDOR: SOLO CONSULTAR DETALLES */

                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary text-nowrap"
                              disabled={guardando}
                              onClick={() => verDetalle(p)}
                            >

                              <i className="bi bi-eye me-1"></i>

                              {abierto === p.id
                                ? 'Ocultar detalle'
                                : 'Ver detalle'}

                            </button>

                          ) : (

                            /* ADMIN: MENÚ COMPLETO */

                            <div className="dropdown">

                              <button
                                className="btn btn-sm btn-outline-secondary dropdown-toggle"
                                type="button"
                                data-bs-toggle="dropdown"
                                data-bs-popper-config='{"strategy":"fixed"}'
                                disabled={
                                  guardando || formularioAbierto
                                }
                              >
                                Acciones
                              </button>

                              <ul className="dropdown-menu dropdown-menu-end">

                                {/* VER DETALLE */}

                                <li>

                                  <button
                                    className="dropdown-item"
                                    type="button"
                                    onClick={() => verDetalle(p)}
                                  >

                                    <i className="bi bi-eye me-2"></i>

                                    {abierto === p.id
                                      ? 'Ocultar detalle'
                                      : 'Ver detalle'}

                                  </button>

                                </li>

                                {/* MARCAR COMO PAGADO */}

                                {!soloLectura &&
                                  p.estado === 'PENDIENTE' && (

                                    <li>

                                      <button
                                        className="dropdown-item"
                                        type="button"
                                        onClick={() =>
                                          cambiarEstado(
                                            p,
                                            'CONFIRMADO'
                                          )
                                        }
                                      >
                                        <i className="bi bi-cash-coin me-2"></i>
                                        Marcar como pagado
                                      </button>

                                    </li>

                                  )}

                                {/* MARCAR COMO ENVIADO */}

                                {puedeEnviar && (

                                  <li>

                                    <button
                                      className="dropdown-item"
                                      type="button"
                                      onClick={() =>
                                        cambiarEstado(
                                          p,
                                          'ENVIADO'
                                        )
                                      }
                                    >
                                      <i className="bi bi-truck me-2"></i>
                                      Marcar como enviado
                                    </button>

                                  </li>

                                )}

                                {/* MARCAR COMO ENTREGADO */}

                                {puedeEntregar && (

                                  <li>

                                    <button
                                      className="dropdown-item"
                                      type="button"
                                      onClick={() =>
                                        cambiarEstado(
                                          p,
                                          'ENTREGADO'
                                        )
                                      }
                                    >
                                      <i className="bi bi-check2-circle me-2"></i>
                                      Marcar como entregado
                                    </button>

                                  </li>

                                )}

                                {/* CANCELAR PEDIDO */}

                                {puedeCancelar && (

                                  <>

                                    <li>
                                      <hr className="dropdown-divider" />
                                    </li>

                                    <li>

                                      <button
                                        className="dropdown-item text-danger"
                                        type="button"
                                        onClick={() =>
                                          cambiarEstado(
                                            p,
                                            'CANCELADO'
                                          )
                                        }
                                      >
                                        <i className="bi bi-x-circle me-2"></i>
                                        Cancelar pedido
                                      </button>

                                    </li>

                                  </>

                                )}

                                {/* ELIMINAR PEDIDO */}

                                {puedeEliminar && (

                                  <>

                                    <li>
                                      <hr className="dropdown-divider" />
                                    </li>

                                    <li>

                                      <button
                                        className="dropdown-item text-danger"
                                        type="button"
                                        onClick={() => eliminar(p)}
                                      >
                                        <i className="bi bi-trash me-2"></i>
                                        Eliminar pedido
                                      </button>

                                    </li>

                                  </>

                                )}

                              </ul>

                            </div>

                          )}

                        </td>

                      </tr>

                      {/* DETALLE DEL PEDIDO */}

                      {abierto === p.id && (

                        <tr className="table-light">

                          <td colSpan={6} className="p-3">

                            {/* Dirección visible solo para ADMIN */}

                            {!soloLectura && (

                              <p className="small mb-2">

                                <i className="bi bi-geo-alt me-1"></i>

                                {p.direccionEntrega}

                              </p>

                            )}

                            <h6 className="fw-semibold small mb-2">
                              Productos del pedido #{p.id}
                            </h6>

                            {detalles.length === 0 ? (

                              <p className="small text-muted mb-0">
                                No hay detalles registrados.
                              </p>

                            ) : (

                              <ul className="list-unstyled small mb-0">

                                {detalles.map((d) => (

                                  <li
                                    key={d.id}
                                    className="d-flex justify-content-between border-bottom py-2"
                                  >

                                    <span>
                                      {nombreProducto(d.productoId)}
                                      {' × '}
                                      {d.cantidad}
                                    </span>

                                    <span className="fw-semibold">
                                      {formatearPrecio(d.subtotal)}
                                    </span>

                                  </li>

                                ))}

                              </ul>

                            )}

                          </td>

                        </tr>

                      )}

                    </Fragment>

                  )
                })}

              </tbody>

            </table>

            {pedidos.datos.length === 0 && (

              <p className="text-center text-muted py-4 mb-0">
                Todavía no hay pedidos.
              </p>

            )}

          </div>

        </div>

      )}

    </>
  )
}

export default SeccionPedidos