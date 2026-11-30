import type { Usuario } from './Usuario'

// Lo que responde POST /api/usuarios/login (LoginResponse.java en ms_usuario).
export interface RespuestaLogin {
  token: string
  usuario: Usuario
}