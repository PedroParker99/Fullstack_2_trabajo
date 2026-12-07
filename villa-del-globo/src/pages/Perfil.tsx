/*
 * Perfil.tsx — PÁGINA "MI CUENTA" (/perfil)
 *
 * Tiene un menú lateral con 4 secciones:
 *   - perfil      -> ver y editar mis datos (PUT a ms_usuario).
 *   - compras     -> mi historial de pedidos (ms_pedido).
 *   - direcciones -> ver, agregar y editar direcciones (ms_direccion).
 *   - favoritos   -> mis productos favoritos.
 * La sección activa se guarda en el estado "seccion".
 * Solo se puede entrar con sesión (está protegida en App.tsx con RutaProtegida).
 */
import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import FormularioDatos from '../components/perfil/FormularioDatos'
import FormularioDireccion from '../components/perfil/FormularioDireccion'
import HistorialCompras from '../components/perfil/HistorialCompras'
import MisFavoritos from '../components/perfil/MisFavoritos'
import { useDatosApi } from '../hooks/useDatosApi'
import { useSesion } from '../hooks/useSesion'
import type { Direccion } from '../models/Direccion'
import type { Usuario } from '../models/Usuario'
import {
  actualizarDireccion,
  crearDireccion,
  direccionVacia,
  eliminarDireccion,
  establecerPredeterminada,
  obtenerDireccionesUsuario,
} from '../services/direccionService'
import type { DatosDireccion } from '../services/direccionService'
import { obtenerPedidosUsuario } from '../services/pedidoService'
import { actualizarUsuario } from '../services/usuarioService'
import { obtenerMensajeError } from '../utils/errores'
import { textoUbicacion } from '../services/ubicacionService'

// Las únicas 4 secciones posibles. Si escribo otra, TypeScript me marca el error.
type Seccion = 'perfil' | 'compras' | 'direcciones' | 'favoritos'

function Perfil() {

  const { usuario, cerrarSesion, actualizarDatosSesion } = useSesion()

  const [seccion, setSeccion] = useState<Seccion>('perfil')
  const [editandoDatos, setEditandoDatos] = useState(false)

  // Qué dirección se está editando (o "nueva" si se está creando una).
  const [direccionEditando, setDireccionEditando] =
    useState<number | 'nueva' | null>(null)

  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState<string | null>(null)

  const usuarioId = usuario?.id ?? null

  // Cargar pedidos y direcciones
  const cargarPedidos = useCallback(
    () => (
      usuarioId
        ? obtenerPedidosUsuario(usuarioId)
        : Promise.resolve([])
    ),
    [usuarioId]
  )

  const cargarDirecciones = useCallback(
    () => (
      usuarioId
        ? obtenerDireccionesUsuario(usuarioId)
        : Promise.resolve([])
    ),
    [usuarioId]
  )

  const pedidos = useDatosApi(cargarPedidos, [])
  const direcciones = useDatosApi(cargarDirecciones, [])

  // Actualizar datos personales
  const guardarDatos = async (datos: Usuario) => {

    setGuardando(true)
    setError(null)

    try {

      const actualizado = await actualizarUsuario(datos)

      actualizarDatosSesion(actualizado)
      setEditandoDatos(false)

    } catch (e) {

      setError(obtenerMensajeError(e))

    } finally {

      setGuardando(false)

    }
  }

  // Crear o actualizar dirección
  const guardarDireccion = async (
    datos: DatosDireccion,
    original?: Direccion
  ) => {

    if (!usuarioId) return

    setGuardando(true)
    setError(null)

    try {

      if (original) {
        await actualizarDireccion({
          ...original,
          ...datos
        })
      } else {
        await crearDireccion(usuarioId, datos)
      }

      setDireccionEditando(null)
      direcciones.recargar()

    } catch (e) {

      setError(obtenerMensajeError(e))

    } finally {

      setGuardando(false)

    }
  }

  // Eliminar una dirección del usuario.
  const eliminar = async (direccion: Direccion) => {
    if (!usuarioId || guardando || direccionEditando !== null) return

    if (direccion.usuarioId !== usuarioId) return

    const confirmado = window.confirm(
      `¿Deseas eliminar la dirección ${direccion.calle} ${direccion.numero}?\n\n` +
      'Esta acción no se puede deshacer.'
    )

    if (!confirmado) return

    setGuardando(true)
    setError(null)
    setMensaje(null)

    try {
      await eliminarDireccion(direccion.id)

      setMensaje('Dirección eliminada correctamente.')
      direcciones.recargar()

    } catch (e) {
      setError(obtenerMensajeError(e))

    } finally {
      setGuardando(false)
    }
  }

  // Cambiar dirección predeterminada.
  const cambiarPredeterminada = async (direccion: Direccion) => {
    if (
      !usuarioId ||
      guardando ||
      direccionEditando !== null ||
      direccion.predeterminada ||
      direccion.usuarioId !== usuarioId
    ) return

    setGuardando(true)
    setError(null)
    setMensaje(null)

    try {
      await establecerPredeterminada(direccion.id)

      setMensaje('Dirección predeterminada actualizada correctamente.')
      direcciones.recargar()

    } catch (e) {
      setError(obtenerMensajeError(e))

    } finally {
      setGuardando(false)
    }
  }

  // Navegación entre secciones
  const cambiarSeccion = (id: Seccion) => {
    if (guardando) return

    setSeccion(id)
    setEditandoDatos(false)
    setDireccionEditando(null)
    setError(null)
    setMensaje(null)
  }

  // Validar sesión
  if (!usuario) {
    return (
      <main className="container py-5">

        <div className="bg-white rounded-4 shadow-sm p-5 text-center">

          <i className="bi bi-person-lock fs-1 text-muted"></i>

          <h1 className="fw-bold mt-3">
            Inicia sesión para ver tu cuenta
          </h1>

          <Link
            to="/ingresar"
            className="btn btn-rosa mt-3"
          >
            Iniciar sesión
          </Link>

        </div>

      </main>
    )
  }

  // Elementos del menú lateral
  const itemMenu = (
    id: Seccion,
    icono: string,
    texto: string
  ) => (

    <button
      type="button"
      className={`perfil-menu-item w-100 border-0 bg-transparent text-start ${
        seccion === id ? 'active' : ''
      }`}
      onClick={() => cambiarSeccion(id)}
    >
      <i className={`bi ${icono}`}></i>
      {texto}
    </button>

  )

  return (
    <main className="container py-5">

      <div className="cuenta-panel bg-white rounded-4 shadow-sm overflow-hidden">

        {/* Encabezado */}
        <header className="p-4 p-lg-5 border-bottom">

          <span className="text-rosa small fw-semibold">
            MI CUENTA
          </span>

          <h1 className="fw-bold mt-2 mb-1">
            Hola, {usuario.nombre}
          </h1>

          <p className="text-muted mb-0">
            Administra tu información, compras y preferencias.
          </p>

        </header>

        <div className="row g-0">

          {/* Menú lateral */}
          <aside className="col-lg-3 border-end">

            <nav className="p-3 p-lg-4">

              {itemMenu('perfil', 'bi-person', 'Mi perfil')}

              {itemMenu('compras', 'bi-box-seam', 'Mis compras')}

              {itemMenu('direcciones', 'bi-geo-alt', 'Mis direcciones')}

              {itemMenu('favoritos', 'bi-heart', 'Mis favoritos')}

              <hr className="my-3" />

              <button
                type="button"
                className="perfil-menu-item w-100 border-0 bg-transparent text-start text-danger"
                onClick={cerrarSesion}
              >
                <i className="bi bi-box-arrow-right"></i>
                Cerrar sesión
              </button>

            </nav>

          </aside>

          {/* Contenido principal */}
          <section className="col-lg-9">

            <div className="p-4 p-lg-5">
              {mensaje && (
                <div className="alert alert-success" role="alert">
                  <i className="bi bi-check-circle me-2"></i>
                  {mensaje}
                </div>
              )}

              {error && (
                <div className="alert alert-danger" role="alert">

                  <i className="bi bi-exclamation-triangle me-2"></i>

                  {error}

                </div>
              )}

              {/* Información personal */}
              {seccion === 'perfil' && (
                <>

                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                    <div>

                      <h3 className="fw-bold mb-1">
                        Información personal
                      </h3>

                      <p className="text-muted mb-0">
                        Datos principales de tu cuenta
                      </p>

                    </div>

                    {!editandoDatos && (
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => setEditandoDatos(true)}
                      >
                        <i className="bi bi-pencil me-2"></i>
                        Editar
                      </button>
                    )}

                  </div>

                  {editandoDatos ? (

                    <FormularioDatos
                      usuario={usuario}
                      guardando={guardando}
                      onGuardar={guardarDatos}
                      onCancelar={() => setEditandoDatos(false)}
                    />

                  ) : (

                    <div className="row g-4">

                      <div className="col-md-6">

                        <small className="text-muted">
                          Nombre
                        </small>

                        <p className="fw-semibold mb-0">
                          {usuario.nombre} {usuario.apellido}
                        </p>

                      </div>

                      <div className="col-md-6">

                        <small className="text-muted">
                          Correo electrónico
                        </small>

                        <p className="fw-semibold mb-0">
                          {usuario.correo}
                        </p>

                      </div>

                      <div className="col-md-6">

                        <small className="text-muted">
                          Teléfono
                        </small>

                        <p className="fw-semibold mb-0">
                          {usuario.telefono}
                        </p>

                      </div>

                      <div className="col-md-6">

                        <small className="text-muted">
                          Tipo de cuenta
                        </small>

                        <p className="mb-0">

                          <span className="badge bg-rosa">
                            {usuario.rol}
                          </span>

                        </p>

                      </div>

                    </div>

                  )}

                </>
              )}

              {/* Historial de compras */}
              {seccion === 'compras' && (

                <HistorialCompras
                  pedidos={pedidos.datos}
                  cargando={pedidos.cargando}
                  error={pedidos.error}
                />

              )}

              {/* Productos favoritos */}
              {seccion === 'favoritos' && (

                <MisFavoritos />

              )}

              {/* Direcciones */}
              {seccion === 'direcciones' && (
                <>

                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                    <div>

                      <h3 className="fw-bold mb-1">
                        Mis direcciones
                      </h3>

                      <p className="text-muted mb-0">
                        Direcciones de entrega
                      </p>

                    </div>

                    {direccionEditando === null && (

                      <button
                        type="button"
                        className="btn btn-rosa"
                        onClick={() => setDireccionEditando('nueva')}
                      >
                        <i className="bi bi-plus-lg me-2"></i>
                        Agregar dirección
                      </button>

                    )}

                  </div>

                  {/* Nueva dirección */}
                  {direccionEditando === 'nueva' && (

                    <FormularioDireccion
                      inicial={direccionVacia}
                      guardando={guardando}
                      onGuardar={(datos) => guardarDireccion(datos)}
                      onCancelar={() => setDireccionEditando(null)}
                    />

                  )}

                  {/* Cargando direcciones */}
                  {direcciones.cargando && (

                    <div
                      className="spinner-border text-rosa"
                      role="status"
                    />

                  )}

                  {/* Error de direcciones */}
                  {direcciones.error && (

                    <div className="alert alert-danger">
                      {direcciones.error}
                    </div>

                  )}

                  {/* Sin direcciones */}
                  {!direcciones.cargando &&
                    !direcciones.error &&
                    direcciones.datos.length === 0 && (

                      <p className="text-muted">
                        No tienes direcciones registradas.
                      </p>

                    )}

                  {/* Lista de direcciones */}
                  {direcciones.datos.map((d) =>

                    direccionEditando === d.id ? (

                      <FormularioDireccion
                        key={d.id}
                        inicial={d}
                        guardando={guardando}
                        onGuardar={(datos) =>
                          guardarDireccion(datos, d)
                        }
                        onCancelar={() =>
                          setDireccionEditando(null)
                        }
                      />

                    ) : (

                      <div
                        key={d.id}
                        className="border rounded-4 p-3 mb-3 d-flex justify-content-between gap-3"
                      >

                        <div>

                          <strong>

                            {d.calle} {d.numero}

                            {d.departamento
                              ? `, ${d.departamento}`
                              : ''}

                          </strong>

                          {d.predeterminada && (

                            <span className="badge bg-rosa ms-2">
                              Predeterminada
                            </span>

                          )}

                          <p className="small text-muted mb-0">

                            {textoUbicacion(
                              d.comuna,
                              d.ciudad,
                              d.region
                            )}

                          </p>

                        </div>

                        <div className="d-flex flex-wrap gap-2 align-self-start">

                          {!d.predeterminada && (
                            <button
                              type="button"
                              className="btn btn-outline-success btn-sm"
                              disabled={guardando || direccionEditando !== null}
                              onClick={() => cambiarPredeterminada(d)}
                            >
                              <i className="bi bi-star me-1"></i>
                              Establecer como predeterminada
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn btn-outline-dark btn-sm"
                            disabled={guardando || direccionEditando !== null}
                            onClick={() => {
                              setMensaje(null)
                              setError(null)
                              setDireccionEditando(d.id)
                            }}
                          >
                            <i className="bi bi-pencil me-1"></i>
                            Editar
                          </button>

                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            disabled={guardando || direccionEditando !== null}
                            onClick={() => eliminar(d)}
                          >
                            <i className="bi bi-trash me-1"></i>
                            Eliminar
                          </button>

                        </div>

                      </div>

                    )

                  )}

                </>
              )}

            </div>

          </section>

        </div>

      </div>

    </main>
  )
}

export default Perfil