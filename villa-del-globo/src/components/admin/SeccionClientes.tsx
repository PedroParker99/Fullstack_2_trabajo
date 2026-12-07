/*
 * SeccionClientes.tsx — GESTIÓN DE USUARIOS
 *
 * Permite crear, editar, cambiar roles,
 * consultar pedidos y eliminar usuarios.
 *
 * Solo ADMIN puede administrar cuentas.
 * Un administrador no puede eliminar
 * ni cambiar el rol de su propia cuenta.
 */

import { Fragment, useState } from 'react'
import { useDatosApi } from '../../hooks/useDatosApi'
import { useSesion } from '../../hooks/useSesion'

import type { Pedido } from '../../models/Pedido'
import type { Usuario, RolUsuario } from '../../models/Usuario'

import { obtenerPedidosUsuario } from '../../services/pedidoService'

import {
  actualizarUsuario,
  crearUsuarioAdmin,
  eliminarUsuario,
  obtenerUsuarios,
} from '../../services/usuarioService'

import type {
  NuevoUsuarioAdmin,
} from '../../services/usuarioService'

import { obtenerMensajeError } from '../../utils/errores'
import { formatearPrecio } from '../../utils/formato'

import FormularioDatos from '../perfil/FormularioDatos'
import EncabezadoSeccion from './EncabezadoSeccion'
import FormularioCliente from './FormularioCliente'

const coloresRol: Record<RolUsuario, string> = {
  ADMIN: 'bg-dark',
  VENDEDOR: 'bg-primary',
  CLIENTE: 'bg-rosa',
}

function SeccionClientes() {

  const usuarios = useDatosApi(obtenerUsuarios, [])
  const { usuario: usuarioActual } = useSesion()

  const [editando, setEditando] =
    useState<number | null>(null)

  const [rolEditado, setRolEditado] =
    useState<RolUsuario>('CLIENTE')

  const [verPedidosDe, setVerPedidosDe] =
    useState<number | null>(null)

  const [pedidos, setPedidos] =
    useState<Pedido[]>([])

  const [guardando, setGuardando] =
    useState(false)

  const [formularioAbierto, setFormularioAbierto] =
    useState(false)

  const [busqueda, setBusqueda] =
    useState('')

  const [filtroRol, setFiltroRol] =
    useState<RolUsuario | ''>('')

  const [mensaje, setMensaje] = useState<{
    tipo: 'success' | 'danger'
    texto: string
  } | null>(null)

  // INDICADORES DE USUARIOS.

  const totalAdmin = usuarios.datos.filter(
    (u) => u.rol === 'ADMIN'
  ).length

  const totalVendedores = usuarios.datos.filter(
    (u) => u.rol === 'VENDEDOR'
  ).length

  const totalClientes = usuarios.datos.filter(
    (u) => u.rol === 'CLIENTE'
  ).length

  // BUSCADOR Y FILTROS.

  const normalizar = (texto: string) =>
    texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()

  const usuariosFiltrados = usuarios.datos.filter((u) => {

    const texto = normalizar(
      `${u.id} ${u.nombre} ${u.apellido} ${u.correo} ${u.telefono}`
    )

    const coincideBusqueda =
      texto.includes(normalizar(busqueda))

    const coincideRol =
      !filtroRol || u.rol === filtroRol

    return coincideBusqueda && coincideRol

  })

  // CREAR USUARIO.

  const crear = async (datos: NuevoUsuarioAdmin) => {

    if (
      guardando ||
      usuarioActual?.rol !== 'ADMIN'
    ) return

    setGuardando(true)
    setMensaje(null)

    try {

      const nuevo = await crearUsuarioAdmin(datos)

      setMensaje({
        tipo: 'success',
        texto: `Usuario ${nuevo.nombre} ${nuevo.apellido} creado correctamente con rol ${nuevo.rol}.`,
      })

      setFormularioAbierto(false)
      setBusqueda('')
      setFiltroRol('')

      usuarios.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  // INICIAR EDICIÓN.

  const empezarEdicion = (u: Usuario) => {

    if (
      guardando ||
      usuarioActual?.rol !== 'ADMIN'
    ) return

    setMensaje(null)
    setVerPedidosDe(null)
    setEditando(u.id)
    setRolEditado(u.rol)

  }

  // ACTUALIZAR DATOS Y ROL.

  const guardar = async (datos: Usuario) => {

    if (
      guardando ||
      usuarioActual?.rol !== 'ADMIN'
    ) return

    const original = usuarios.datos.find(
      (u) => u.id === datos.id
    )

    if (!original) return

    // El administrador no puede cambiar
    // el rol de su propia cuenta.

    const nuevoRol =
      datos.id === usuarioActual.id
        ? original.rol
        : rolEditado

    if (nuevoRol !== original.rol) {

      const confirmado = window.confirm(
        `¿Deseas cambiar el rol de ${original.nombre}?\n\n` +
        `Rol actual: ${original.rol}\n` +
        `Nuevo rol: ${nuevoRol}`
      )

      if (!confirmado) return

    }

    setGuardando(true)
    setMensaje(null)

    try {

      const actualizado = await actualizarUsuario({
        ...datos,
        rol: nuevoRol,
      })

      setEditando(null)

      setMensaje({
        tipo: 'success',
        texto: `Usuario ${actualizado.nombre} ${actualizado.apellido} actualizado. Rol: ${actualizado.rol}.`,
      })

      usuarios.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  // MOSTRAR PEDIDOS DEL USUARIO.

  const mostrarPedidos = async (u: Usuario) => {

    if (guardando) return

    setEditando(null)
    setMensaje(null)

    if (verPedidosDe === u.id) {

      setVerPedidosDe(null)
      setPedidos([])
      return

    }

    setGuardando(true)

    try {

      setPedidos(
        await obtenerPedidosUsuario(u.id)
      )

      setVerPedidosDe(u.id)

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  // ELIMINAR USUARIO.
  // Permite eliminar ADMIN, VENDEDOR y CLIENTE.
  // No permite eliminar la cuenta propia.

  const eliminar = async (u: Usuario) => {

    if (
      guardando ||
      formularioAbierto ||
      editando !== null ||
      usuarioActual?.rol !== 'ADMIN'
    ) return

    // Proteger la cuenta del administrador conectado.

    if (u.id === usuarioActual.id) {

      setMensaje({
        tipo: 'danger',
        texto: 'No puedes eliminar tu propia cuenta.',
      })

      return

    }

    // Confirmación antes de eliminar.

    const confirmado = window.confirm(
      `¿Deseas eliminar definitivamente este usuario?\n\n` +
      `Nombre: ${u.nombre} ${u.apellido}\n` +
      `Correo: ${u.correo}\n` +
      `Rol: ${u.rol}\n\n` +
      'No debe tener pedidos ni direcciones asociadas.\n' +
      'Sus favoritos y refresh tokens serán eliminados.\n\n' +
      'Esta acción no se puede deshacer.'
    )

    if (!confirmado) return

    setGuardando(true)
    setMensaje(null)

    try {

      await eliminarUsuario(u.id)

      if (verPedidosDe === u.id) {

        setVerPedidosDe(null)
        setPedidos([])

      }

      setMensaje({
        tipo: 'success',
        texto: `Usuario ${u.nombre} ${u.apellido} (${u.rol}) eliminado correctamente.`,
      })

      usuarios.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  const bloqueado =
    guardando || editando !== null

  return (

    <>

      {/* ENCABEZADO */}

      <EncabezadoSeccion
        titulo="Usuarios"
        descripcion="Administra las cuentas y los roles de Villa del Globo."
        textoBoton="Nuevo usuario"
        formularioAbierto={formularioAbierto}
        onAlternar={() => {

          if (!guardando) {

            setEditando(null)
            setVerPedidosDe(null)
            setMensaje(null)

            setFormularioAbierto(
              (abierto) => !abierto
            )

          }

        }}
      />

      {/* FORMULARIO DE CREACIÓN */}

      {formularioAbierto && (

        <FormularioCliente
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

      {usuarios.error && (

        <div
          className="alert alert-danger"
          role="alert"
        >
          {usuarios.error}
        </div>

      )}

      {usuarios.cargando && (

        <div className="text-center py-5">

          <div
            className="spinner-border text-rosa"
            role="status"
          />

          <p className="text-muted mt-3">
            Cargando usuarios...
          </p>

        </div>

      )}

      {!usuarios.cargando && !usuarios.error && (

        <>

          {/* INDICADORES */}

          <div className="row g-3 mb-4">

            {[
              {
                titulo: 'Total usuarios',
                cantidad: usuarios.datos.length,
                icono: 'bi-people',
                color: 'text-primary',
              },
              {
                titulo: 'Administradores',
                cantidad: totalAdmin,
                icono: 'bi-shield-check',
                color: 'text-dark',
              },
              {
                titulo: 'Vendedores',
                cantidad: totalVendedores,
                icono: 'bi-person-badge',
                color: 'text-primary',
              },
              {
                titulo: 'Clientes',
                cantidad: totalClientes,
                icono: 'bi-person-check',
                color: 'text-success',
              },
            ].map((item) => (

              <div
                key={item.titulo}
                className="col-6 col-xl-3"
              >

                <div className="card border rounded-4 shadow-sm h-100">

                  <div className="card-body">

                    <i
                      className={`bi ${item.icono} fs-3 ${item.color}`}
                    ></i>

                    <p className="small text-muted mt-2 mb-1">
                      {item.titulo}
                    </p>

                    <h3 className={`fw-bold mb-0 ${item.color}`}>
                      {item.cantidad}
                    </h3>

                  </div>

                </div>

              </div>

            ))}

          </div>

          {/* BUSCADOR Y FILTROS */}

          <div className="card border rounded-4 shadow-sm mb-4">

            <div className="card-body">

              <div className="row g-3 align-items-end">

                <div className="col-12 col-lg-7">

                  <label
                    htmlFor="buscarUsuario"
                    className="form-label small fw-semibold"
                  >
                    Buscar usuario
                  </label>

                  <div className="input-group">

                    <span className="input-group-text bg-white">
                      <i className="bi bi-search"></i>
                    </span>

                    <input
                      id="buscarUsuario"
                      type="search"
                      className="form-control"
                      placeholder="Nombre, correo o ID..."
                      disabled={bloqueado}
                      value={busqueda}
                      onChange={(e) =>
                        setBusqueda(e.target.value)
                      }
                    />

                  </div>

                </div>

                <div className="col-8 col-lg-3">

                  <label
                    htmlFor="filtroRol"
                    className="form-label small fw-semibold"
                  >
                    Filtrar por rol
                  </label>

                  <select
                    id="filtroRol"
                    className="form-select"
                    disabled={bloqueado}
                    value={filtroRol}
                    onChange={(e) =>
                      setFiltroRol(
                        e.target.value as RolUsuario | ''
                      )
                    }
                  >

                    <option value="">
                      Todos
                    </option>

                    <option value="ADMIN">
                      Administradores
                    </option>

                    <option value="VENDEDOR">
                      Vendedores
                    </option>

                    <option value="CLIENTE">
                      Clientes
                    </option>

                  </select>

                </div>

                <div className="col-4 col-lg-2">

                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    disabled={bloqueado}
                    onClick={() => {

                      setBusqueda('')
                      setFiltroRol('')

                    }}
                  >

                    <i className="bi bi-arrow-counterclockwise me-1"></i>

                    Limpiar

                  </button>

                </div>

              </div>

            </div>

          </div>

          {/* TABLA DE USUARIOS */}

          <div className="card border rounded-4 shadow-sm">

            <div className="card-header bg-white p-3">

              <div className="d-flex justify-content-between align-items-center">

                <h6 className="fw-bold mb-0">
                  Listado de usuarios
                </h6>

                <span className="small text-muted">
                  {usuariosFiltrados.length} resultados
                </span>

              </div>

            </div>

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">

                  <tr>

                    <th>ID</th>
                    <th>Usuario</th>
                    <th>Correo electrónico</th>
                    <th>Teléfono</th>
                    <th>Rol</th>

                    <th className="text-end pe-3">
                      Acciones
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {usuariosFiltrados.map((u) => (

                    <Fragment key={u.id}>

                      <tr>

                        <td>{u.id}</td>

                        <td className="fw-semibold">

                          {u.nombre} {u.apellido}

                          {u.id === usuarioActual?.id && (

                            <small className="d-block text-muted">
                              Tu cuenta
                            </small>

                          )}

                        </td>

                        <td>{u.correo}</td>

                        <td>{u.telefono}</td>

                        <td>

                          <span
                            className={`badge ${coloresRol[u.rol]}`}
                          >
                            {u.rol}
                          </span>

                        </td>

                        <td className="text-end pe-3">

                          <div className="dropdown">

                            <button
                              className="btn btn-sm btn-outline-secondary dropdown-toggle"
                              type="button"
                              data-bs-toggle="dropdown"
                              data-bs-popper-config='{"strategy":"fixed"}'
                              disabled={
                                bloqueado ||
                                formularioAbierto
                              }
                            >
                              Acciones
                            </button>

                            <ul className="dropdown-menu dropdown-menu-end">

                              {/* EDITAR DATOS Y ROL */}

                              <li>

                                <button
                                  className="dropdown-item"
                                  type="button"
                                  onClick={() =>
                                    empezarEdicion(u)
                                  }
                                >

                                  <i className="bi bi-pencil me-2"></i>

                                  Editar datos y rol

                                </button>

                              </li>

                              {/* VER PEDIDOS */}

                              <li>

                                <button
                                  className="dropdown-item"
                                  type="button"
                                  onClick={() =>
                                    mostrarPedidos(u)
                                  }
                                >

                                  <i className="bi bi-bag-check me-2"></i>

                                  {verPedidosDe === u.id
                                    ? 'Ocultar pedidos'
                                    : 'Ver pedidos'}

                                </button>

                              </li>

                              {/* ELIMINAR CUALQUIER ROL */}
                              {/* EXCEPTO LA CUENTA PROPIA */}

                              {usuarioActual?.rol === 'ADMIN' &&
                                u.id !== usuarioActual.id && (

                                  <>

                                    <li>
                                      <hr className="dropdown-divider" />
                                    </li>

                                    <li>

                                      <button
                                        className="dropdown-item text-danger"
                                        type="button"
                                        onClick={() =>
                                          eliminar(u)
                                        }
                                      >

                                        <i className="bi bi-trash me-2"></i>

                                        Eliminar usuario

                                      </button>

                                    </li>

                                  </>

                                )}

                              {/* PROTECCIÓN DE LA CUENTA PROPIA */}

                              {u.id === usuarioActual?.id && (

                                <>

                                  <li>
                                    <hr className="dropdown-divider" />
                                  </li>

                                  <li>

                                    <span
                                      className="dropdown-item-text small text-muted"
                                    >

                                      <i className="bi bi-shield-lock me-2"></i>

                                      Cuenta propia protegida

                                    </span>

                                  </li>

                                </>

                              )}

                            </ul>

                          </div>

                        </td>

                      </tr>

                      {/* EDITAR USUARIO */}

                      {editando === u.id && (

                        <tr className="table-light">

                          <td colSpan={6} className="p-4">

                            <h6 className="fw-bold mb-3">
                              Editar usuario #{u.id}
                            </h6>

                            <div className="mb-3">

                              <label
                                htmlFor={`rol-${u.id}`}
                                className="form-label fw-semibold small"
                              >
                                Rol del usuario
                              </label>

                              <select
                                id={`rol-${u.id}`}
                                className="form-select"
                                style={{ maxWidth: '350px' }}
                                value={rolEditado}
                                disabled={
                                  guardando ||
                                  u.id === usuarioActual?.id
                                }
                                onChange={(e) =>
                                  setRolEditado(
                                    e.target.value as RolUsuario
                                  )
                                }
                              >

                                <option value="CLIENTE">
                                  Cliente
                                </option>

                                <option value="VENDEDOR">
                                  Vendedor
                                </option>

                                <option value="ADMIN">
                                  Administrador
                                </option>

                              </select>

                              {u.id === usuarioActual?.id && (

                                <small className="text-muted">

                                  No puedes cambiar el rol
                                  de tu propia cuenta.

                                </small>

                              )}

                            </div>

                            <FormularioDatos
                              usuario={u}
                              guardando={guardando}
                              onGuardar={guardar}
                              onCancelar={() => {

                                if (!guardando) {

                                  setEditando(null)

                                }

                              }}
                            />

                          </td>

                        </tr>

                      )}

                      {/* PEDIDOS DEL USUARIO */}

                      {verPedidosDe === u.id && (

                        <tr className="table-light">

                          <td colSpan={6} className="p-3">

                            {pedidos.length === 0 ? (

                              <p className="small text-muted mb-0">
                                Este usuario no tiene pedidos.
                              </p>

                            ) : (

                              <ul className="list-unstyled small mb-0">

                                {pedidos.map((p) => (

                                  <li
                                    key={p.id}
                                    className="d-flex justify-content-between border-bottom py-2"
                                  >

                                    <span>

                                      Pedido #{p.id}

                                      {' · '}

                                      {new Date(
                                        p.fechaPedido
                                      ).toLocaleDateString('es-CL')}

                                      {' · '}

                                      {p.estado}

                                    </span>

                                    <span className="fw-semibold">

                                      {formatearPrecio(p.total)}

                                    </span>

                                  </li>

                                ))}

                              </ul>

                            )}

                          </td>

                        </tr>

                      )}

                    </Fragment>

                  ))}

                  {/* SIN RESULTADOS */}

                  {usuariosFiltrados.length === 0 && (

                    <tr>

                      <td
                        colSpan={6}
                        className="text-center py-5"
                      >

                        <i className="bi bi-search fs-2 text-muted"></i>

                        <h6 className="fw-bold mt-3">
                          No encontramos usuarios
                        </h6>

                        <p className="text-muted small mb-0">
                          Prueba cambiando los filtros.
                        </p>

                      </td>

                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </div>

        </>

      )}

    </>

  )
}

export default SeccionClientes