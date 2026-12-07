/*
 * usuarioService.ts — PETICIONES A ms_usuario
 *
 * Registro público: siempre CLIENTE.
 * Creación administrativa: permite seleccionar el rol.
 */

import type { Usuario, RolUsuario } from '../models/Usuario'
import type { RespuestaLogin } from '../models/RespuestaLogin'
import { apiUsuarios } from './api'

// Datos para el registro público.
export type NuevoUsuario =
  Omit<Usuario, 'id' | 'rol'> & {
    contrasena: string
  }

// Datos para crear usuarios desde el panel ADMIN.
export type NuevoUsuarioAdmin = NuevoUsuario & {
  rol: RolUsuario
}

// LISTAR USUARIOS.
export const obtenerUsuarios = async (): Promise<Usuario[]> => {
  const respuesta =
    await apiUsuarios.get<Usuario[]>('/usuarios')

  return respuesta.data
}

// REGISTRO PÚBLICO — SOLO CLIENTE.
export const crearUsuario = async (
  datos: NuevoUsuario
): Promise<Usuario> => {

  const respuesta =
    await apiUsuarios.post<Usuario>(
      '/usuarios',
      datos
    )

  return respuesta.data
}

// CREAR USUARIO — EXCLUSIVO ADMIN.
export const crearUsuarioAdmin = async (
  datos: NuevoUsuarioAdmin
): Promise<Usuario> => {

  const respuesta =
    await apiUsuarios.post<Usuario>(
      '/usuarios/admin',
      datos
    )

  return respuesta.data
}

// INICIAR SESIÓN.
export const ingresar = async (
  correo: string,
  contrasena: string
): Promise<RespuestaLogin> => {

  const respuesta =
    await apiUsuarios.post<RespuestaLogin>(
      '/usuarios/login',
      {
        correo: correo.trim(),
        contrasena,
      }
    )

  return respuesta.data
}

// ACTUALIZAR USUARIO.
export const actualizarUsuario = async (
  usuario: Usuario
): Promise<Usuario> => {

  const respuesta =
    await apiUsuarios.put<Usuario>(
      `/usuarios/${usuario.id}`,
      usuario
    )

  return respuesta.data
}

// ELIMINAR USUARIO.
export const eliminarUsuario = async (
  id: number
): Promise<void> => {

  await apiUsuarios.delete(`/usuarios/${id}`)
}