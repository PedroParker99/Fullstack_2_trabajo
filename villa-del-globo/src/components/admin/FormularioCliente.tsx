/*
 * FormularioCliente.tsx — CREACIÓN ADMINISTRATIVA DE USUARIOS
 *
 * Permite crear cuentas ADMIN, VENDEDOR y CLIENTE.
 */

import { useState } from 'react'
import type { FormEvent } from 'react'
import type { RolUsuario } from '../../models/Usuario'
import type { NuevoUsuarioAdmin } from '../../services/usuarioService'

import {
  validarContrasena,
  validarTelefono,
} from '../../utils/validaciones'

interface FormularioClienteProps {
  guardando: boolean
  onGuardar: (datos: NuevoUsuarioAdmin) => void
}

const vacio: NuevoUsuarioAdmin = {
  nombre: '',
  apellido: '',
  correo: '',
  telefono: '',
  contrasena: '',
  rol: 'CLIENTE',
}

const permisos: Record<RolUsuario, string> = {
  ADMIN: 'Acceso completo a la administración de la tienda.',
  VENDEDOR: 'Puede consultar productos, stock y pedidos. No puede modificar registros.',
  CLIENTE: 'Puede comprar, administrar su perfil y sus direcciones.',
}

function FormularioCliente({
  guardando,
  onGuardar,
}: FormularioClienteProps) {

  const [datos, setDatos] =
    useState<NuevoUsuarioAdmin>(vacio)

  const [verContrasena, setVerContrasena] =
    useState(false)

  const [error, setError] =
    useState<string | null>(null)

  const cambiar = <
    K extends keyof NuevoUsuarioAdmin,
  >(
    campo: K,
    valor: NuevoUsuarioAdmin[K]
  ) => {

    setDatos((actual) => ({
      ...actual,
      [campo]: valor,
    }))
  }

  const enviar = (
    evento: FormEvent<HTMLFormElement>
  ) => {

    evento.preventDefault()

    if (guardando) return

    const problema =

      (datos.nombre.trim() &&
        datos.apellido.trim()
        ? null
        : 'Escribe el nombre y el apellido.') ??

      (datos.correo.includes('@')
        ? null
        : 'Escribe un correo válido.') ??

      validarTelefono(datos.telefono) ??

      validarContrasena(
        datos.contrasena,
        datos.contrasena
      )

    if (problema) {

      setError(problema)
      return
    }

    // Confirmación adicional para cuentas administrativas.
    if (datos.rol === 'ADMIN') {

      const confirmado = window.confirm(
        '¿Deseas crear un nuevo administrador?\n\n' +
        'Esta cuenta tendrá acceso completo al sistema.'
      )

      if (!confirmado) return
    }

    setError(null)

    onGuardar({
      ...datos,
      nombre: datos.nombre.trim(),
      apellido: datos.apellido.trim(),
      correo: datos.correo.trim(),
    })
  }

  return (

    <form
      onSubmit={enviar}
      className="card border-0 shadow-sm p-4 mb-4"
      noValidate
    >

      <h5 className="fw-bold mb-1">
        Nuevo usuario
      </h5>

      <p className="small text-muted mb-3">
        Completa los datos y selecciona el rol
        que tendrá la nueva cuenta.
      </p>

      <fieldset disabled={guardando}>

        <div className="row g-3">

          {/* NOMBRE */}

          <div className="col-md-6">

            <label
              htmlFor="cliNombre"
              className="form-label small"
            >
              Nombre
            </label>

            <input
              id="cliNombre"
              className="form-control"
              value={datos.nombre}
              onChange={(e) =>
                cambiar('nombre', e.target.value)
              }
            />

          </div>

          {/* APELLIDO */}

          <div className="col-md-6">

            <label
              htmlFor="cliApellido"
              className="form-label small"
            >
              Apellido
            </label>

            <input
              id="cliApellido"
              className="form-control"
              value={datos.apellido}
              onChange={(e) =>
                cambiar('apellido', e.target.value)
              }
            />

          </div>

          {/* CORREO */}

          <div className="col-md-6">

            <label
              htmlFor="cliCorreo"
              className="form-label small"
            >
              Correo electrónico
            </label>

            <input
              id="cliCorreo"
              type="email"
              className="form-control"
              value={datos.correo}
              onChange={(e) =>
                cambiar('correo', e.target.value)
              }
            />

          </div>

          {/* TELÉFONO */}

          <div className="col-md-6">

            <label
              htmlFor="cliTelefono"
              className="form-label small"
            >
              Teléfono (9 dígitos)
            </label>

            <input
              id="cliTelefono"
              className="form-control"
              placeholder="912345678"
              maxLength={9}
              value={datos.telefono}
              onChange={(e) =>
                cambiar('telefono', e.target.value)
              }
            />

          </div>

          {/* CONTRASEÑA */}

          <div className="col-md-6">

            <label
              htmlFor="cliContrasena"
              className="form-label small"
            >
              Contraseña inicial
            </label>

            <div className="input-group">

              <input
                id="cliContrasena"
                type={verContrasena ? 'text' : 'password'}
                className="form-control"
                autoComplete="new-password"
                value={datos.contrasena}
                onChange={(e) =>
                  cambiar('contrasena', e.target.value)
                }
              />

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() =>
                  setVerContrasena((v) => !v)
                }
                aria-label={
                  verContrasena
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                }
              >

                <i className={
                  verContrasena
                    ? 'bi bi-eye-slash'
                    : 'bi bi-eye'
                }></i>

              </button>

            </div>

            <div className="form-text">
              Mínimo 8 caracteres, con letras y números.
            </div>

          </div>

          {/* SELECTOR DE ROL */}

          <div className="col-md-6">

            <label
              htmlFor="cliRol"
              className="form-label small"
            >
              Rol del usuario
            </label>

            <select
              id="cliRol"
              className="form-select"
              value={datos.rol}
              onChange={(e) =>
                cambiar(
                  'rol',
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

          </div>

          {/* DESCRIPCIÓN DE PERMISOS */}

          <div className="col-12">

            <div className="bg-light border rounded-3 p-3">

              <div className="fw-semibold mb-1">

                <i className="bi bi-shield-check me-2"></i>

                Permisos del rol {datos.rol}

              </div>

              <p className="small text-muted mb-0">
                {permisos[datos.rol]}
              </p>

            </div>

          </div>

        </div>

      </fieldset>

      {error && (

        <div
          className="alert alert-danger mt-3 mb-0"
          role="alert"
        >
          {error}
        </div>

      )}

      <div className="mt-3">

        <button
          type="submit"
          className="btn btn-rosa"
          disabled={guardando}
        >
          {guardando
            ? 'Guardando...'
            : 'Crear usuario'}
        </button>

      </div>

    </form>
  )
}

export default FormularioCliente