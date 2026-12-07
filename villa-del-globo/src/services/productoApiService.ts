/*
 * productoApiService.ts — PETICIONES A ms_producto (PUERTO 8081)
 *
 * El backend devuelve los productos con un formato (ProductoApi) un poco distinto
 * al que usa la tienda (Producto). Por eso existe convertirProducto():
 * "traduce" cada producto del backend al formato del frontend
 * (por ejemplo imagenUrl -> imagen, y disponible = stock > 0).
 * También tiene las funciones del admin para productos e inventarios.
 */
import type { Categoria, Producto } from '../models/Producto'
import type { Inventario } from '../models/Inventario'
import type { ProductoApi } from '../models/ProductoApi'
import { apiProductos } from './api'

// Categorías que conoce la tienda. Si el backend manda otra, la dejo como "Accesorios".
const categoriasValidas: Categoria[] = [
    'Set Decoración',
    'Globos',
    'Manteles',
    'Vasos y Vajilla',
    'Piñatas',
    'Accesorios',
]

// Adaptador: recibe un producto del backend y devuelve uno con el formato de la tienda.
// "??" pone un valor por defecto si el dato viene vacío (por ejemplo, una imagen genérica).
export const convertirProducto = (api: ProductoApi): Producto => ({
    id: api.id,
    nombre: api.nombre,
    descripcion: api.descripcion ?? '',
    precio: api.precio,
    imagen: api.imagenUrl ?? '/img/Villa_del_Globo_Mark.avif',
    tematica: api.tematica ?? '',
    categoria: categoriasValidas.includes(api.categoria as Categoria)
        ? (api.categoria as Categoria)
        : 'Accesorios',
    stock: api.stock,
    disponible: api.stock > 0,
})

// GET /api/productos y convierto cada uno con .map(convertirProducto).
export const obtenerProductosApi = async (): Promise<Producto[]> => {
    const respuesta = await apiProductos.get<ProductoApi[]>('/productos')
    return respuesta.data.map(convertirProducto)
}
// ---------- Administración (panel admin) ----------

// GET /api/productos, tal como vienen del backend (sin adaptar)
export const obtenerProductosBackend = async (): Promise<ProductoApi[]> => {
  const respuesta = await apiProductos.get<ProductoApi[]>('/productos')
  return respuesta.data
}

// PUT /api/productos/{id}  (nombre, descripción, precio, categoría, imagen)
export const actualizarProductoApi = async (producto: ProductoApi): Promise<ProductoApi> => {
  const respuesta = await apiProductos.put<ProductoApi>(`/productos/${producto.id}`, producto)
  return respuesta.data
}

// GET /api/inventarios
export const obtenerInventarios = async (): Promise<Inventario[]> => {
  const respuesta = await apiProductos.get<Inventario[]>('/inventarios')
  return respuesta.data
}

// PUT /api/inventarios/{id}  (cambia el stock; ms_producto sincroniza el stock del producto)
export const actualizarInventario = async (inventario: Inventario): Promise<Inventario> => {
  const respuesta = await apiProductos.put<Inventario>(`/inventarios/${inventario.id}`, inventario)
  return respuesta.data
}

// Datos que escribe el admin al crear un producto (el id lo pone ms_producto)
export type NuevoProducto = Omit<ProductoApi, 'id'>

// POST /api/productos   (solo ADMIN)
export const crearProductoApi = async (datos: NuevoProducto): Promise<ProductoApi> => {
  const respuesta = await apiProductos.post<ProductoApi>('/productos', datos)
  return respuesta.data
}

// POST /api/inventarios   (solo ADMIN)
// Cada producto necesita su registro de inventario para poder venderse
// (de ahí se descuenta el stock cuando alguien compra).
export const crearInventario = async (
  productoId: number,
  cantidadDisponible: number,
  stockMinimo: number
): Promise<Inventario> => {
  const respuesta = await apiProductos.post<Inventario>('/inventarios', {
    productoId,
    cantidadDisponible,
    stockMinimo,
  })
  return respuesta.data
}

export const eliminarProductoApi = async (
  id: number
): Promise<void> => {
  await apiProductos.delete(`/productos/${id}`)
}