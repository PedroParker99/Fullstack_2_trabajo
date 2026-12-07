/*
 * useProductos.ts — HOOK QUE TRAE LOS PRODUCTOS DE LA TIENDA
 *
 * Pide el catálogo a ms_producto (puerto 8081) apenas se monta el componente.
 * Lo usan Home, Coleccion y MisFavoritos.
 * Devuelve { productos, cargando, error } para que la página sepa qué mostrar.
 */
import { useEffect, useState } from 'react'
import type { Producto } from '../models/Producto'
import { obtenerProductosApi } from '../services/productoApiService'

export function useProductos() {
    const [productos, setProductos] = useState<Producto[]>([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // El [] del final hace que esto se ejecute UNA sola vez, al abrir la página.
    // "activo" evita guardar datos si el usuario ya se fue de la página.
    useEffect(() => {
        let activo = true

        obtenerProductosApi()
            .then((datos) => {
                if (activo) {
                    setProductos(datos)
                    setError(null)
                }
            })
            .catch(() => {
                if (activo) {
                    setProductos([])
                    setError('No se pudo conectar con el servidor de productos.')
                }
            })
            .finally(() => {
                if (activo) setCargando(false)
            })

        return () => {
            activo = false
        }
    }, [])

    return { productos, cargando, error }
}