/*
 * Usuario.ts — FORMA DE UN USUARIO
 *
 * rol puede ser 'CLIENTE' o 'ADMIN'. La contraseña NO está aquí porque
 * el backend nunca la devuelve (solo la recibe al registrarse).
 */
// Forma en que ms_usuario devuelve un usuario (entidad Usuario.java).
export interface Usuario {
  id: number
  nombre: string
  apellido: string
  correo: string
  telefono: string
  rol: string
}