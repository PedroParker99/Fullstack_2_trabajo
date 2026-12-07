/*
 * FormularioCliente.tsx — EL ADMIN CREA UN CLIENTE A MANO
 *
 * Formulario "controlado": cada input muestra lo que hay en el estado "datos"
 * y cada vez que se escribe algo se actualiza el estado con cambiar().
 * Antes de guardar se valida con las mismas funciones del registro
 * (validarContrasena, validarTelefono) y luego se llama a onGuardar(),
 * que es la función de SeccionClientes que hace el POST a ms_usuario.
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { NuevoUsuario } from '../../services/usuarioService'
import { validarContrasena, validarTelefono } from '../../utils/validaciones'

interface FormularioClienteProps {
  guardando: boolean
  onGuardar: (datos: NuevoUsuario) => void
}

// Valores iniciales: todo vacío. También lo uso para limpiar el formulario después de guardar.
const vacio: NuevoUsuario = { nombre: '', apellido: '', correo: '', telefono: '', contrasena: '' }

// Formulario para que el admin registre un cliente a mano
// (por ejemplo, alguien que llamó por teléfono para hacer un pedido).
// Usa las mismas reglas que el registro de la tienda.
function FormularioCliente({ guardando, onGuardar }: FormularioClienteProps) {
  const [datos, setDatos] = useState<NuevoUsuario>(vacio)
  const [verContrasena, setVerContrasena] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Un solo manejador para todos los campos: [campo] cambia solo la propiedad que se escribió.
  const cambiar = (campo: keyof NuevoUsuario, valor: string) => {
    setDatos((actual) => ({ ...actual, [campo]: valor }))
  }

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    // La contraseña la escribe el admin una sola vez, por eso la comparo consigo misma
    const problema =
      (datos.nombre.trim() && datos.apellido.trim() ? null : 'Escribe el nombre y el apellido.') ??
      (datos.correo.includes('@') ? null : 'Escribe un correo válido.') ??
      validarTelefono(datos.telefono) ??
      validarContrasena(datos.contrasena, datos.contrasena)

    if (problema) {
      setError(problema)
      return
    }
    setError(null)
    onGuardar({ ...datos, nombre: datos.nombre.trim(), apellido: datos.apellido.trim(), correo: datos.correo.trim() })
  }

  return (
    <form onSubmit={enviar} className="card border-0 shadow-sm p-4 mb-4" noValidate>
      <h5 className="fw-bold mb-1">Nuevo cliente</h5>
      <p className="small text-muted mb-3">
        Se crea como CLIENTE. Dale la contraseña al cliente para que pueda entrar a su cuenta.
      </p>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="cliNombre" className="form-label small">Nombre</label>
          <input id="cliNombre" className="form-control" value={datos.nombre}
            onChange={(e) => cambiar('nombre', e.target.value)} />
        </div>
        <div className="col-md-6">
          <label htmlFor="cliApellido" className="form-label small">Apellido</label>
          <input id="cliApellido" className="form-control" value={datos.apellido}
            onChange={(e) => cambiar('apellido', e.target.value)} />
        </div>
        <div className="col-md-6">
          <label htmlFor="cliCorreo" className="form-label small">Correo</label>
          <input id="cliCorreo" type="email" className="form-control" value={datos.correo}
            onChange={(e) => cambiar('correo', e.target.value)} />
        </div>
        <div className="col-md-6">
          <label htmlFor="cliTelefono" className="form-label small">Teléfono (9 dígitos)</label>
          <input id="cliTelefono" className="form-control" placeholder="912345678" value={datos.telefono}
            onChange={(e) => cambiar('telefono', e.target.value)} />
        </div>
        <div className="col-md-6">
          <label htmlFor="cliContrasena" className="form-label small">Contraseña inicial</label>
          <div className="input-group">
            <input id="cliContrasena" type={verContrasena ? 'text' : 'password'} className="form-control"
              autoComplete="new-password" value={datos.contrasena}
              onChange={(e) => cambiar('contrasena', e.target.value)} />
            <button type="button" className="btn btn-outline-secondary"
              onClick={() => setVerContrasena((v) => !v)}
              aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              <i className={verContrasena ? 'bi bi-eye-slash' : 'bi bi-eye'}></i>
            </button>
          </div>
          <div className="form-text">Mínimo 8 caracteres, con letras y números.</div>
        </div>
      </div>

      {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}

      <div className="mt-3">
        <button type="submit" className="btn btn-rosa" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Crear cliente'}
        </button>
      </div>
    </form>
  )
}

export default FormularioCliente
