/*
 * Registro.tsx — PÁGINA PARA CREAR UNA CUENTA (/registro)
 *
 * Valida los datos en el navegador (contraseña de 8+ caracteres, que coincida
 * la confirmación y teléfono de 9 dígitos), luego crea la cuenta en ms_usuario
 * (POST /api/usuarios) y después hace el login automático para dejarte conectado.
 * El backend le pone el id y el rol CLIENTE: nadie se puede registrar como ADMIN.
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { useSesion } from '../hooks/useSesion'
import type { Usuario } from '../models/Usuario'
import { crearUsuario, ingresar } from '../services/usuarioService'
import type { NuevoUsuario } from '../services/usuarioService'
import { obtenerMensajeError } from '../utils/errores'
import { LARGO_MINIMO_CONTRASENA, validarContrasena, validarTelefono } from '../utils/validaciones'

// Valores iniciales del formulario (todo vacío).
const formularioVacio: NuevoUsuario = {
  nombre: '',
  apellido: '',
  correo: '',
  telefono: '',
  contrasena: '',
}

function Registro() {
  const { iniciarSesion } = useSesion()
  const [formulario, setFormulario] = useState<NuevoUsuario>(formularioVacio)
  // La confirmación va aparte: solo sirve en el formulario, no se envía al backend.
  const [confirmacion, setConfirmacion] = useState('')
  const [verContrasena, setVerContrasena] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [usuarioCreado, setUsuarioCreado] = useState<Usuario | null>(null)

  // Un solo manejador para los campos del formulario.
  const cambiarCampo = (campo: keyof NuevoUsuario, valor: string) => {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()

    // Validación en el frontend: evita una llamada al servidor si ya sabemos que falla.
    // El backend vuelve a validar, porque nunca hay que confiar solo en el navegador.
    const errorValidacion =
      validarTelefono(formulario.telefono) ??
      validarContrasena(formulario.contrasena, confirmacion)

    if (errorValidacion) {
      setError(errorValidacion)
      return
    }

    setEnviando(true)
    setError(null)

    try {
      await crearUsuario(formulario)
      // Crear la cuenta no entrega token: se hace el login con los mismos datos
      // para que quede conectado apenas crea su cuenta.
      const { token, usuario, refreshToken } = await ingresar(formulario.correo, formulario.contrasena)
      iniciarSesion(token, usuario, refreshToken)
      setUsuarioCreado(usuario)
      setFormulario(formularioVacio)
      setConfirmacion('')
    } catch (e) {
      setError(obtenerMensajeError(e))
    } finally {
      setEnviando(false)
    }
  }

  if (usuarioCreado) {
    return (
      <main className="container py-5">
        <div className="bg-white rounded-4 shadow-sm p-5 text-center mx-auto" style={{ maxWidth: '560px' }}>
          <i className="bi bi-person-check-fill text-success display-4"></i>
          <h1 className="fw-bold mt-3">¡Bienvenido/a, {usuarioCreado.nombre}! 🎈</h1>
          <p className="text-muted">
            Tu cuenta quedó registrada con el correo {usuarioCreado.correo}.
          </p>
          <Link to="/coleccion" className="btn btn-rosa mt-2">
            Ir a la tienda
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="container py-5">
      <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 mx-auto" style={{ maxWidth: '560px' }}>
        <span className="text-rosa small fw-bold text-uppercase">Mi cuenta</span>
        <h1 className="fw-bold mt-2 mb-4">Crear cuenta</h1>

        <form onSubmit={enviar}>
          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="nombre" className="form-label">Nombre</label>
              <input
                id="nombre"
                className="form-control"
                required
                value={formulario.nombre}
                onChange={(e) => cambiarCampo('nombre', e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="apellido" className="form-label">Apellido</label>
              <input
                id="apellido"
                className="form-control"
                required
                value={formulario.apellido}
                onChange={(e) => cambiarCampo('apellido', e.target.value)}
              />
            </div>

            <div className="col-12">
              <label htmlFor="correo" className="form-label">Correo electrónico</label>
              <input
                id="correo"
                type="email"
                className="form-control"
                autoComplete="email"
                required
                value={formulario.correo}
                onChange={(e) => cambiarCampo('correo', e.target.value)}
              />
            </div>

            <div className="col-12">
              <label htmlFor="telefono" className="form-label">Teléfono</label>
              <input
                id="telefono"
                type="tel"
                className="form-control"
                placeholder="912345678"
                required
                value={formulario.telefono}
                onChange={(e) => cambiarCampo('telefono', e.target.value)}
              />
              <div className="form-text">9 dígitos, sin +56.</div>
            </div>

            <div className="col-md-6">
              <label htmlFor="contrasena" className="form-label">Contraseña</label>
              <input
                id="contrasena"
                type={verContrasena ? 'text' : 'password'}
                className="form-control"
                autoComplete="new-password"
                required
                value={formulario.contrasena}
                onChange={(e) => cambiarCampo('contrasena', e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="confirmacion" className="form-label">Repetir contraseña</label>
              <input
                id="confirmacion"
                type={verContrasena ? 'text' : 'password'}
                className="form-control"
                autoComplete="new-password"
                required
                value={confirmacion}
                onChange={(e) => setConfirmacion(e.target.value)}
              />
            </div>

            <div className="col-12 d-flex justify-content-between align-items-center">
              <div className="form-text mt-0">
                Mínimo {LARGO_MINIMO_CONTRASENA} caracteres, con letras y números.
              </div>
              <div className="form-check mb-0">
                <input
                  id="verContrasena"
                  type="checkbox"
                  className="form-check-input"
                  checked={verContrasena}
                  onChange={(e) => setVerContrasena(e.target.checked)}
                />
                <label htmlFor="verContrasena" className="form-check-label small">Mostrar</label>
              </div>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger mt-4 mb-0" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-rosa w-100 mt-4" disabled={enviando}>
            {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </main>
  )
}

export default Registro