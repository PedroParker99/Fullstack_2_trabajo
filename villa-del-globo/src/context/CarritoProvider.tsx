/*
 * CarritoProvider.tsx — EL QUE MANEJA EL CARRITO DE VERDAD
 *
 * Guarda los productos del carrito en un useState y los comparte con el Context.
 * Las reglas (no pasarse del stock, sumar cantidades, calcular el total...)
 * NO están aquí, sino en services/carritoService.ts. Así este archivo queda
 * corto y las reglas se pueden probar con tests por separado.
 * El carrito se guarda en localStorage, así no se pierde si recargas la página.
 */
import { useEffect, useState, type ReactNode } from "react";
import type { Producto } from "../models/Producto";
import type { ItemCarrito } from "../models/ItemCarrito";
import * as servicio from "../services/carritoService";
import { CarritoContext } from "./CarritoContext";

interface CarritoProviderProps {
  children: ReactNode;
}

export function CarritoProvider({ children }: CarritoProviderProps) {
  // Carga "perezosa": la función solo se ejecuta la primera vez, para leer el carrito guardado.
  const [items, setItems] = useState<ItemCarrito[]>(() =>
    servicio.cargarCarrito()
  );

  // Cada vez que cambian los items, los guardo en el navegador (localStorage).
  useEffect(() => {
    servicio.guardarCarrito(items);
  }, [items]);

  // Uso setItems((actual) => ...) para trabajar siempre con el valor más nuevo del carrito.
  const agregar = (producto: Producto) => {
    setItems((actual) => servicio.agregarProducto(actual, producto));
  };

  const quitar = (idProducto: number) => {
    setItems((actual) => servicio.quitarProducto(actual, idProducto));
  };

  const cambiarCantidad = (idProducto: number, cantidad: number) => {
    setItems((actual) =>
      servicio.cambiarCantidad(actual, idProducto, cantidad)
    );
  };

  // Deja el carrito vacío (se usa después de pagar).
  const vaciar = () => setItems([]);

  // Le paso al Provider todo lo que los demás componentes pueden usar.
  // total y cantidadTotal se calculan aquí cada vez, no se guardan en otro estado.
  return (
    <CarritoContext.Provider
      value={{
        items,
        total: servicio.calcularTotal(items),
        cantidadTotal: servicio.contarItems(items),
        agregar,
        quitar,
        cambiarCantidad,
        vaciar,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
}