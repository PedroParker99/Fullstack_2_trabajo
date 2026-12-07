/*
 * ProductoApi.ts — FORMA DE UN PRODUCTO TAL COMO LO DEVUELVE ms_producto
 *
 * Es igual a la entidad Producto.java del backend.
 * La tienda lo transforma a Producto con convertirProducto() (productoApiService).
 */
export interface ProductoApi {
    id: number
    nombre: string
    descripcion: string | null
    precio: number
    stock: number
    imagenUrl: string | null
    categoria: string | null
    tematica: string | null
}