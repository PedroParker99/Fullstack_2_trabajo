/*
 * RespuestaLogin.ts — LO QUE DEVUELVE EL LOGIN
 *
 * token: el JWT que se manda después en cada petición ("Authorization: Bearer ...").
 * usuario: los datos de la persona (sin la contraseña).
 */
import type { Usuario } from './Usuario'

export interface RespuestaLogin {
  token: string
  usuario: Usuario
  refreshToken: string
}