/*
 * carritoService.ts — LAS REGLAS DEL CARRITO
 *
 * Son funciones "puras": reciben el carrito actual y devuelven uno NUEVO,
 * sin modificar el original (por eso se usan map, filter y el operador ...).
 * Reglas principales:
 *   - No se pueden agregar productos agotados.
 *   - Si el producto ya está, se suma 1 a su cantidad (sin pasarse del stock).
 *   - La cantidad mínima es 1 (si llega a 0 se quita).
 * También guardan y leen el carrito en localStorage.
 * Estas funciones tienen tests en carritoService.test.ts.
 */
import type { Producto } from "../models/Producto";
import type { ItemCarrito } from "../models/ItemCarrito";

// AGREGAR PRODUCTO
export function agregarProducto(
  items: ItemCarrito[],
  producto: Producto
): ItemCarrito[] {

  // Impedir agregar productos agotados
  if (!producto.disponible || producto.stock === 0) {
    return items;
  }

  const existe = items.find(
    (item) => item.producto.id === producto.id
  );

  if (existe) {

    // Comprobar el stock disponible
    if (
      producto.stock !== undefined &&
      existe.cantidad >= producto.stock
    ) {
      return items;
    }

    return items.map((item) =>
      item.producto.id === producto.id
        ? {
            ...item,
            producto,
            cantidad: item.cantidad + 1
          }
        : item
    );
  }

  return [...items, { producto, cantidad: 1 }];
}

// QUITAR PRODUCTO
export function quitarProducto(
  items: ItemCarrito[],
  idProducto: number
): ItemCarrito[] {
  return items.filter(
    (item) => item.producto.id !== idProducto
  );
}

// CAMBIAR CANTIDAD
export function cambiarCantidad(
  items: ItemCarrito[],
  idProducto: number,
  cantidad: number
): ItemCarrito[] {

  if (!Number.isInteger(cantidad)) {
    return items;
  }

  if (cantidad <= 0) {
    return quitarProducto(items, idProducto);
  }

  return items.map((item) => {

    if (item.producto.id !== idProducto) {
      return item;
    }

    if (!item.producto.disponible) {
      return item;
    }

    const stock = item.producto.stock;

    const cantidadPermitida =
      stock !== undefined
        ? Math.min(cantidad, stock)
        : cantidad;

    return {
      ...item,
      cantidad: cantidadPermitida
    };
  });
}

// CALCULAR TOTAL
export function calcularTotal(
  items: ItemCarrito[]
): number {
  return items.reduce(
    (acumulado, item) =>
      acumulado + item.producto.precio * item.cantidad,
    0
  );
}

// CONTAR PRODUCTOS
export function contarItems(
  items: ItemCarrito[]
): number {
  return items.reduce(
    (acumulado, item) =>
      acumulado + item.cantidad,
    0
  );
}

// ALMACENAMIENTO LOCAL
const CLAVE_CARRITO = "villa-del-globo-carrito";

export function cargarCarrito(): ItemCarrito[] {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO);

    return guardado
      ? (JSON.parse(guardado) as ItemCarrito[])
      : [];

  } catch {
    return [];
  }
}

export function guardarCarrito(
  items: ItemCarrito[]
): void {
  try {
    localStorage.setItem(
      CLAVE_CARRITO,
      JSON.stringify(items)
    );
  } catch {
    // El carrito sigue funcionando en memoria
  }
}