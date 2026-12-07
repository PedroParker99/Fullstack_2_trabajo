/*
 * Producto.ts — FORMA DE UN PRODUCTO EN LA TIENDA (FRONTEND)
 *
 * Ojo: es distinta a ProductoApi (la del backend). productoApiService las convierte.
 * "Categoria" es un tipo con solo las 6 categorías permitidas.
 * precioAnterior y stock llevan "?" porque son opcionales.
 */
export type Categoria =
  | 'Set Decoración'
  | 'Globos'
  | 'Manteles'
  | 'Vasos y Vajilla'
  | 'Piñatas'
  | 'Accesorios'

export interface Producto {
  id: number
  nombre: string
  descripcion: string
  precio: number
  precioAnterior?: number
  imagen: string
  tematica: string
  categoria: Categoria
  stock?: number
  disponible: boolean
}