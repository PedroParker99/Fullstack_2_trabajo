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
