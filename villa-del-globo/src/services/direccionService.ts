import type { Direccion } from '../models/Direccion'
import { apiDirecciones } from './api'

export const obtenerDireccionesUsuario = async (
  usuarioId: number
): Promise<Direccion[]> => {
  const respuesta = await apiDirecciones.get<Direccion[]>(
    `/direcciones/usuario/${usuarioId}`
  )

  return respuesta.data
}

export type DatosDireccion = Omit<
  Direccion,
  'id' | 'usuarioId' | 'predeterminada'
>

export const direccionVacia: DatosDireccion = {
  calle: '',
  numero: '',
  departamento: '',
  comuna: '',
  ciudad: '',
  region: '',
  referencia: '',
}

export const actualizarDireccion = async (
  direccion: Direccion
): Promise<Direccion> => {
  const respuesta = await apiDirecciones.put<Direccion>(
    `/direcciones/${direccion.id}`,
    direccion
  )

  return respuesta.data
}

export const crearDireccion = async (
  usuarioId: number,
  datos: DatosDireccion,
  predeterminada: boolean = false
): Promise<Direccion> => {
  const respuesta = await apiDirecciones.post<Direccion>(
    '/direcciones',
    {
      ...datos,
      usuarioId,
      predeterminada,
    }
  )

  return respuesta.data
}