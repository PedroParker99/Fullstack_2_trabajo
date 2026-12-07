/*
 * usuarioService.ts — PETICIONES A ms_usuario (PUERTO 8087)
 *
 * Todas las funciones son "async": esperan (await) la respuesta del backend
 * y devuelven solo los datos (respuesta.data).
 * Funciones: obtener usuarios, crear usuario (registro), ingresar (login)
 * y actualizar los datos de un usuario.
 */
import type { Usuario } from '../models/Usuario'
import type { RespuestaLogin } from '../models/RespuestaLogin'
import { apiUsuarios } from './api'

// Datos que escribe la persona en el formulario de registro.
// Omit = "Usuario, pero sin id ni rol" (esos los pone el sistema).
// & { contrasena } = se le suma la contraseña, que NO es parte de Usuario
// porque ms_usuario nunca la devuelve (WRITE_ONLY en Usuario.java).
export type NuevoUsuario = Omit<Usuario, 'id' | 'rol'> & { contrasena: string }

// GET /api/usuarios
export const obtenerUsuarios = async (): Promise<Usuario[]> => {
  const respuesta = await apiUsuarios.get<Usuario[]>('/usuarios')
  return respuesta.data
}

// POST /api/usuarios
// Antes aquí se pedía la lista completa de usuarios para calcular el siguiente id
// (y se mandaba el rol). Ahora el id y el rol CLIENTE los pone ms_usuario,
// así que solo mando lo que escribió la persona.
// La contraseña viaja en texto plano y el backend la guarda encriptada con BCrypt.
export const crearUsuario = async (datos: NuevoUsuario): Promise<Usuario> => {
  const respuesta = await apiUsuarios.post<Usuario>('/usuarios', datos)
  return respuesta.data
}

// POST /api/usuarios/login
// Si las credenciales son correctas, ms_usuario responde { token, usuario }.
// Si no, responde 401 y Axios lanza un error con "Correo o contraseña incorrectos".
export const ingresar = async (correo: string, contrasena: string): Promise<RespuestaLogin> => {
  const respuesta = await apiUsuarios.post<RespuestaLogin>('/usuarios/login', {
    correo: correo.trim(),
    contrasena,
  })
  return respuesta.data
}

// PUT /api/usuarios/{id}
export const actualizarUsuario = async (usuario: Usuario): Promise<Usuario> => {
  const respuesta = await apiUsuarios.put<Usuario>(`/usuarios/${usuario.id}`, usuario)
  return respuesta.data
}