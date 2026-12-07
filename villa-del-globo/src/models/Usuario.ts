/*
 * Usuario.ts — FORMA DE UN USUARIO
 *
 * rol puede ser 'CLIENTE' o 'ADMIN'. La contraseña NO está aquí porque
 * el backend nunca la devuelve (solo la recibe al registrarse).
 */
// Roles disponibles en Villa del Globo.
export type RolUsuario = 'ADMIN' | 'VENDEDOR' | 'CLIENTE'

export interface Usuario {
  id: number
  nombre: string
  apellido: string
  correo: string
  telefono: string
  rol: RolUsuario
}