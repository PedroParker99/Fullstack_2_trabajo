/*
 * RespuestaLogin.ts — LO QUE DEVUELVE EL LOGIN
 *
 * token: el JWT que se manda después en cada petición ("Authorization: Bearer ...").
 * usuario: los datos de la persona (sin la contraseña).
 */
import type { Usuario } from './Usuario'

// Lo que responde POST /api/usuarios/login (LoginResponse.java en ms_usuario).
export interface RespuestaLogin {
  token: string
  usuario: Usuario
}