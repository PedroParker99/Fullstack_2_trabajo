/*
 * Filtros.ts — TIPOS DE LOS FILTROS DE LA COLECCIÓN
 *
 * "type X = 'a' | 'b'" significa que X solo puede valer 'a' o 'b'.
 * Así TypeScript no me deja escribir un orden o una disponibilidad que no existe.
 */
import type { Categoria } from './Producto'

export type Disponibilidad = 'disponible' | 'agotado'

export type OrdenProductos = 'caracteristicas' | 'precio-asc' | 'precio-desc' | 'nombre'

export interface Filtros {
  categorias: Categoria[]
  disponibilidad: Disponibilidad[]
  precioMinimo: number
  precioMaximo: number
}