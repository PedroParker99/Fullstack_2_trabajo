/*
 * Ingresar.tsx — PÁGINA DE LOGIN (/ingresar)
 *
 * Pasos del login:
 *   1. La persona escribe correo y contraseña.
 *   2. Se manda POST /api/usuarios/login a ms_usuario (puerto 8087).
 *   3. ms_usuario compara la contraseña con el hash BCrypt guardado en la base de datos.
 *   4. Si está bien responde { token, usuario }; si no, responde 401.
 *   5. Guardo la sesión con iniciarSesion() y redirijo:
 *      la página que quería ver; si no, admin -> /admin y cliente -> /coleccion.
 * Cuentas de prueba: admin@villadelglobo.cl / pedro.cliente@villadelglobo.cl con Clave1234.
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useSesion } from '../hooks/useSesion'
import { ingresar } from '../services/usuarioService'
import { obtenerMensajeError } from '../utils/errores'

function Ingresar() {
  const { iniciarSesion } = useSesion()
  const navigate = useNavigate()
  // Si RutaProtegida nos mandó aquí, `desde` es la página que la persona quería ver.
  const desde = (useLocation().state as { desde?: string } | null)?.desde

  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [verContrasena, setVerContrasena] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setEnviando(true)
    setError(null)

    try {
      // ms_usuario compara la contraseña con el hash BCrypt guardado.
      // Si no coincide responde 401 y caemos en el catch.
      const { token, usuario, refreshToken } = await ingresar(correo, contrasena)

      // Guarda el token y el usuario: desde aquí Axios envía el token en cada petición.
      iniciarSesion(token, usuario, refreshToken)
      navigate(desde ?? (usuario.rol === 'ADMIN' ? '/admin' : '/coleccion'), { replace: true })
    } catch (e) {
      setError(obtenerMensajeError(e))
      setContrasena('') // por seguridad, se borra lo escrito
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="container py-5">
      <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 mx-auto" style={{ maxWidth: '480px' }}>
        <span className="text-rosa small fw-bold text-uppercase">Mi cuenta</span>
        <h1 className="fw-bold mt-2 mb-4">Iniciar sesión</h1>

        <form onSubmit={enviar}>
          <label htmlFor="correoIngreso" className="form-label">Correo electrónico</label>
          <input
            id="correoIngreso"
            type="email"
            className="form-control"
            placeholder="tucorreo@ejemplo.cl"
            autoComplete="email"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />

          <label htmlFor="contrasenaIngreso" className="form-label mt-3">Contraseña</label>
          <div className="input-group">
            <input
              id="contrasenaIngreso"
              type={verContrasena ? 'text' : 'password'}
              className="form-control"
              autoComplete="current-password"
              required
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setVerContrasena((actual) => !actual)}
              aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              <i className={verContrasena ? 'bi bi-eye-slash' : 'bi bi-eye'}></i>
            </button>
          </div>

          {error && (
            <div className="alert alert-danger mt-3 mb-0" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-rosa w-100 mt-4" disabled={enviando}>
            {enviando ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="text-center text-muted small mt-4 mb-0">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="text-rosa fw-semibold">
            Regístrate
          </Link>
        </p>
      </div>
    </main>
  )
}

export default Ingresar