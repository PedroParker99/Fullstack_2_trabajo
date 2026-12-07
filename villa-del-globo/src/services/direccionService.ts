/*
 * direccionService.ts — PETICIONES A ms_direccion (PUERTO 8086)
 *
 * Obtener las direcciones de un usuario, crear una nueva y actualizar una existente.
 * El id de la dirección lo pone el backend (no lo mando yo).
 */
import type { Direccion } from '../models/Direccion'
import { apiDirecciones } from './api'

// GET /api/direcciones/usuario/{usuarioId}: las direcciones de una persona.
export const obtenerDireccionesUsuario = async (
  usuarioId: number
): Promise<Direccion[]> => {
  const respuesta = await apiDirecciones.get<Direccion[]>(
    `/direcciones/usuario/${usuarioId}`
  )

  return respuesta.data
}

// Lo que escribe la persona en el formulario: una Direccion pero sin id ni usuarioId.
export type DatosDireccion = Omit<
  Direccion,
  'id' | 'usuarioId' | 'predeterminada'
>

// Valores iniciales del formulario de dirección.
export const direccionVacia: DatosDireccion = {
  calle: '',
  numero: '',
  departamento: '',
  comuna: '',
  ciudad: '',
  region: '',
  referencia: '',
}

// PUT /api/direcciones/{id}: cambia una dirección que ya existe.
export const actualizarDireccion = async (
  direccion: Direccion
): Promise<Direccion> => {
  const respuesta = await apiDirecciones.put<Direccion>(
    `/direcciones/${direccion.id}`,
    direccion
  )

  return respuesta.data
}

// POST /api/direcciones: crea una dirección para ese usuario (ms_direccion le pone el id).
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

// DELETE /api/direcciones/{id}
export const eliminarDireccion = async (
  id: number
): Promise<void> => {
  await apiDirecciones.delete(`/direcciones/${id}`)
}

// PATCH /api/direcciones/{id}/predeterminada
export const establecerPredeterminada = async (
  id: number
): Promise<Direccion> => {
  const respuesta = await apiDirecciones.patch<Direccion>(
    `/direcciones/${id}/predeterminada`
  )

  return respuesta.data
}