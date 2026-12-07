/*
 * cuponService.ts — PETICIONES A ms_cupon (PUERTO 8088) Y CÁLCULO DEL DESCUENTO
 *
 * Para la tienda: validarCupon() y calcularDescuento().
 * Para el admin: obtenerCupones(), crearCupon(), actualizarCupon() y estadoCupon().
 */
import type { Cupon } from '../models/Cupon'
import { apiCupones } from './api'

// GET http://localhost:8088/api/cupones/validar/{codigo}
// Si el cupón no existe, está vencido, desactivado o sin usos,
// ms_cupon responde con error y Axios lanza la excepción con su mensaje.
export const validarCupon = async (codigo: string): Promise<Cupon> => {
  const respuesta = await apiCupones.get<Cupon>(
    `/cupones/validar/${encodeURIComponent(codigo.trim())}`
  )
  return respuesta.data
}

// Descuento en pesos. Misma fórmula que ms_pedido:
// total × porcentaje ÷ 100, redondeado a 2 decimales.
// El monto oficial lo calcula el backend; esto es solo para mostrarlo antes de confirmar.
export const calcularDescuento = (total: number, porcentaje: number): number =>
  Math.round(total * porcentaje) / 100

// ---------- Administración (sección "Descuentos" del admin) ----------

// Datos que escribe el admin al crear un cupón.
// El id y los usos actuales los pone ms_cupon (parte en 0 usos).
export type NuevoCupon = Omit<Cupon, 'id' | 'usosActuales'>

// GET http://localhost:8088/api/cupones   (solo ADMIN)
export const obtenerCupones = async (): Promise<Cupon[]> => {
  const respuesta = await apiCupones.get<Cupon[]>('/cupones')
  return respuesta.data
}

// POST http://localhost:8088/api/cupones   (solo ADMIN)
export const crearCupon = async (
  datos: NuevoCupon
): Promise<Cupon> => {

  const respuesta = await apiCupones.post<Cupon>('/cupones', {
    ...datos,
    usosActuales: 0,
  })

  return respuesta.data
}

// PUT http://localhost:8088/api/cupones/{id}   (solo ADMIN)
// Lo uso para activar o desactivar un cupón.
export const actualizarCupon = async (cupon: Cupon): Promise<Cupon> => {
  const respuesta = await apiCupones.put<Cupon>(`/cupones/${cupon.id}`, cupon)
  return respuesta.data
}

// Estado de un cupón para mostrarlo con un color en la tabla del admin.
// `hoy` va en formato AAAA-MM-DD (así se pueden comparar como texto).
export const estadoCupon = (cupon: Cupon, hoy: string): 'Activo' | 'Inactivo' | 'Vencido' | 'Agotado' | 'Programado' => {
  if (!cupon.activo) return 'Inactivo'
  if (cupon.fechaVencimiento < hoy) return 'Vencido'
  if (cupon.usosActuales >= cupon.limiteUsos) return 'Agotado'
  if (cupon.fechaInicio > hoy) return 'Programado'
  return 'Activo'
}

// DELETE /api/cupones/{id} (solo ADMIN)
export const eliminarCupon = async (
  id: number
): Promise<void> => {
  await apiCupones.delete(`/cupones/${id}`)
}