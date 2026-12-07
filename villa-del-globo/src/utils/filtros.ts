/*
 * filtros.ts — FILTRAR Y ORDENAR PRODUCTOS (PÁGINA COLECCIÓN)
 *
 * filtrarProductos(): deja solo los productos que cumplen TODAS las condiciones
 *   (búsqueda por palabras, categorías, disponibilidad y rango de precios).
 * ordenarProductos(): los ordena por precio (menor/mayor), por nombre o como vienen.
 * Son funciones puras (no tocan React), por eso se pueden probar con tests.
 */
import type { Filtros, OrdenProductos } from '../models/Filtros'
import type { Producto } from '../models/Producto'
import { normalizarTexto } from './texto'

// Marcar y desmarcar filtros
export const alternar = <T>(lista: T[], valor: T): T[] =>
  lista.includes(valor)
    ? lista.filter((item) => item !== valor)
    : [...lista, valor]

// Filtrar productos
export const filtrarProductos = (
  productos: Producto[],
  busqueda: string,
  filtros: Filtros
): Producto[] => {

  const palabras = normalizarTexto(busqueda.trim())
    .split(/\s+/)
    .filter(Boolean)

  return productos.filter((producto) => {

    // Búsqueda por palabras
    const textoProducto = normalizarTexto(
      `${producto.nombre}
       ${producto.tematica}
       ${producto.categoria}
       ${producto.descripcion}`
    )

    const cumpleBusqueda = palabras.every(
      (palabra) => textoProducto.includes(palabra)
    )

    // Categorías
    const cumpleCategoria =
      filtros.categorias.length === 0 ||
      filtros.categorias.includes(producto.categoria)

    // Disponibilidad y stock
    const tieneStock =
      producto.stock !== undefined
        ? producto.stock > 0
        : producto.disponible

    const estado = tieneStock
      ? 'disponible'
      : 'agotado'

    const cumpleDisponibilidad =
      filtros.disponibilidad.length === 0 ||
      filtros.disponibilidad.includes(estado)

    // Rango de precios
    const cumplePrecio =
      producto.precio >= filtros.precioMinimo &&
      producto.precio <= filtros.precioMaximo

    return (
      cumpleBusqueda &&
      cumpleCategoria &&
      cumpleDisponibilidad &&
      cumplePrecio
    )
  })
}

// Ordenar productos
export const ordenarProductos = (
  productos: Producto[],
  orden: OrdenProductos
): Producto[] => {

  const copia = [...productos]

  switch (orden) {

    case 'precio-asc':
      return copia.sort((a, b) => a.precio - b.precio)

    case 'precio-desc':
      return copia.sort((a, b) => b.precio - a.precio)

    case 'nombre':
      return copia.sort((a, b) =>
        a.nombre.localeCompare(b.nombre, 'es')
      )

    case 'caracteristicas':
      return copia.sort((a, b) => a.id - b.id)

    default:
      return copia
  }
}