/*
 * sesion.ts — GUARDAR Y LEER LA SESIÓN EN EL NAVEGADOR
 *
 * La sesión ({ token, usuario }) se guarda en localStorage para que no se pierda
 * al recargar la página. Este archivo tiene las funciones para:
 *   - cargarSesion(): leerla (y descartarla si el token ya venció).
 *   - guardarSesion(): guardarla o borrarla.
 *   - obtenerToken(): la usa Axios para mandar el token en cada petición.
 * Los try/catch están porque algunos navegadores (modo privado) bloquean localStorage.
 */
import type { RespuestaLogin } from '../models/RespuestaLogin'

export type Sesion = RespuestaLogin

const CLAVE_SESION = 'villa-del-globo-sesion'

export const EVENTO_SESION_EXPIRADA =
  'villa-del-globo:sesion-expirada'

export const EVENTO_SESION_RENOVADA =
  'villa-del-globo:sesion-renovada'

export const cargarSesion = (): Sesion | null => {
  try {
    const guardado = localStorage.getItem(CLAVE_SESION)

    if (!guardado) return null

    const sesion = JSON.parse(guardado) as Partial<Sesion>

    if (!sesion.token || !sesion.usuario || !sesion.refreshToken) {
      localStorage.removeItem(CLAVE_SESION)
      return null
    }

    return sesion as Sesion

  } catch {
    return null
  }
}

export const guardarSesion = (sesion: Sesion | null): void => {
  try {
    if (sesion) {
      localStorage.setItem(
        CLAVE_SESION,
        JSON.stringify(sesion)
      )
    } else {
      localStorage.removeItem(CLAVE_SESION)
    }
  } catch {
    // Almacenamiento no disponible.
  }
}

export const obtenerToken = (): string | null =>
  cargarSesion()?.token ?? null