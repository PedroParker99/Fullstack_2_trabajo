/*
 * useCarrito.ts — ATAJO PARA USAR EL CARRITO
 *
 * Un "hook personalizado" es una función que empieza con "use" y usa otros hooks.
 * Este lee el CarritoContext y, si alguien lo usa fuera del CarritoProvider,
 * lanza un error claro (así me doy cuenta altiro de que algo está mal armado).
 * Uso: const { items, agregar } = useCarrito()
 */
import { useContext } from "react";
import { CarritoContext } from "../context/CarritoContext";

export function useCarrito() {
  const contexto = useContext(CarritoContext);

  if (!contexto) {
    throw new Error("useCarrito debe usarse dentro de un CarritoProvider");
  }

  return contexto;
}