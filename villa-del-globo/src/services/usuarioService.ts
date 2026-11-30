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
// ms_usuario exige que se envíe el id, así que calculamos el siguiente disponible.
// La contraseña viaja en texto plano y el backend la guarda encriptada con BCrypt.
export const crearUsuario = async (datos: NuevoUsuario): Promise<Usuario> => {
  const usuarios = await obtenerUsuarios()
  const siguienteId = Math.max(0, ...usuarios.map((u) => u.id)) + 1

  const respuesta = await apiUsuarios.post<Usuario>('/usuarios', {
    ...datos,
    id: siguienteId,
    rol: 'CLIENTE',
  })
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