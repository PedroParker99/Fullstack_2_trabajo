import type { Direccion } from '../models/Direccion'
import { apiDirecciones } from './api'

// GET http://localhost:8086/api/direcciones/usuario/{usuarioId}
export const obtenerDireccionesUsuario = async (usuarioId: number): Promise<Direccion[]> => {
  const respuesta = await apiDirecciones.get<Direccion[]>(`/direcciones/usuario/${usuarioId}`)
  return respuesta.data
}


// Datos que escribe el usuario (sin id, ni usuarioId, ni predeterminada)
export type DatosDireccion = Omit<Direccion, 'id' | 'usuarioId' | 'predeterminada'>

export const direccionVacia: DatosDireccion = {
  calle: '',
  numero: '',
  departamento: '',
  comuna: '',
  ciudad: '',
  region: '',
  referencia: '',
}

// PUT http://localhost:8086/api/direcciones/{id}
export const actualizarDireccion = async (direccion: Direccion): Promise<Direccion> => {
  const respuesta = await apiDirecciones.put<Direccion>(`/direcciones/${direccion.id}`, direccion)
  return respuesta.data
}

// POST http://localhost:8086/api/direcciones
// Antes aquí se descargaban las direcciones de TODOS los usuarios para calcular
// el siguiente id. Ahora el id lo pone ms_direccion, así que no lo mando.
export const crearDireccion = async (usuarioId: number, datos: DatosDireccion): Promise<Direccion> => {
  const respuesta = await apiDirecciones.post<Direccion>('/direcciones', {
    ...datos,
    usuarioId,
    predeterminada: false,
  })
  return respuesta.data
}
