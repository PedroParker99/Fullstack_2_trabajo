/*
 * ItemCarrito.ts — UN PRODUCTO DENTRO DEL CARRITO
 *
 * Es simplemente el producto + cuántas unidades se llevan.
 */
import type { Producto } from "./Producto";

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}