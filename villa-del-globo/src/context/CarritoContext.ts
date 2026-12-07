/*
 * CarritoContext.ts — LA "CAJA" COMPARTIDA DEL CARRITO
 *
 * Un Context de React sirve para compartir datos con TODOS los componentes
 * sin tener que pasarlos por props de padre a hijo a nieto...
 * Aquí solo se define QUÉ trae la caja (la interfaz CarritoContextType).
 * Quien la llena de verdad es CarritoProvider.tsx, y quien la lee es el hook useCarrito.
 */
import { createContext } from "react";
import type { Producto } from "../models/Producto";
import type { ItemCarrito } from "../models/ItemCarrito";

// Todo lo que cualquier componente puede usar del carrito:
// los productos, el total en pesos, la cantidad de unidades y las funciones para modificarlo.
export interface CarritoContextType {
  items: ItemCarrito[];
  total: number;
  cantidadTotal: number;
  agregar: (producto: Producto) => void;
  quitar: (idProducto: number) => void;
  cambiarCantidad: (idProducto: number, cantidad: number) => void;
  vaciar: () => void;
}

// Se crea vacío (undefined). El Provider le pone el valor real.
export const CarritoContext = createContext<CarritoContextType | undefined>(
  undefined
);