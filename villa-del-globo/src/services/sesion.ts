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
import { tokenVencido } from '../utils/jwt'

// La sesión es exactamente lo que devuelve el login: { token, usuario }.
export type Sesion = RespuestaLogin

const CLAVE_SESION = 'villa-del-globo-sesion'

// Evento que avisa a React que el backend rechazó el token (401).
export const EVENTO_SESION_EXPIRADA = 'villa-del-globo:sesion-expirada'

// Lee la sesión guardada. Si no tiene token (formato antiguo) o el token venció,
// la descarta: es como si el usuario no hubiera iniciado sesión.
export const cargarSesion = (): Sesion | null => {
  try {
    const guardado = localStorage.getItem(CLAVE_SESION)
    if (!guardado) return null

    const sesion = JSON.parse(guardado) as Partial<Sesion>
    if (!sesion.token || !sesion.usuario || tokenVencido(sesion.token)) {
      localStorage.removeItem(CLAVE_SESION)
      return null
    }
    return sesion as Sesion
  } catch {
    return null
  }
}

// Guarda la sesión, o la borra si recibe null.
export const guardarSesion = (sesion: Sesion | null): void => {
  try {
    if (sesion) {
      localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
    } else {
      localStorage.removeItem(CLAVE_SESION)
    }
  } catch {
    // Si el navegador bloquea el almacenamiento, la sesión dura hasta recargar.
  }
}

// Token vigente, o null. Lo usa Axios en cada petición (services/api.ts).
export const obtenerToken = (): string | null => cargarSesion()?.token ?? null