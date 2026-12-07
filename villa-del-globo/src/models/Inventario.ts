/*
 * Inventario.ts — FORMA DE UN REGISTRO DE INVENTARIO
 *
 * En ms_producto el stock se maneja en la tabla inventarios (un registro por producto).
 * stockMinimo sirve para avisar en el dashboard cuando queda poco.
 */
// Forma en que ms_producto devuelve un inventario (entidad Inventario.java).
export interface Inventario {
  id: number
  productoId: number
  cantidadDisponible: number
  stockMinimo: number
}
