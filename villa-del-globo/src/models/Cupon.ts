/*
 * Cupon.ts — FORMA DE UN CUPÓN
 *
 * Tiene los mismos campos que la tabla "cupones" de db_cupon.
 * fechaInicio y fechaVencimiento vienen como texto "AAAA-MM-DD".
 */
// Forma en que ms_cupon devuelve un cupón (entidad Cupon.java).
export interface Cupon {
  id: number
  codigo: string
  descripcion: string
  descuento: number // porcentaje: 10 = 10 %
  fechaInicio: string
  fechaVencimiento: string
  limiteUsos: number
  usosActuales: number
  activo: boolean
}
