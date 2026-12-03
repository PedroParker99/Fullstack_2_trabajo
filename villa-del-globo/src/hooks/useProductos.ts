import { useEffect, useState } from 'react'
import type { Producto } from '../models/Producto'
import { obtenerProductosApi } from '../services/productoApiService'

export function useProductos() {
    const [productos, setProductos] = useState<Producto[]>([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState<string | null>(null)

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