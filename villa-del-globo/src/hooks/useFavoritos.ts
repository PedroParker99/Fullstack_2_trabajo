import { useEffect, useState } from 'react'
import { useSesion } from './useSesion'

import {
  obtenerFavoritos,
  alternarFavorito,
  EVENTO_FAVORITOS
} from '../services/favoritoService'

export function useFavoritos() {

  const { usuario } = useSesion()
  const usuarioId = usuario?.id ?? null

  const [favoritos, setFavoritos] = useState<number[]>(
    () => obtenerFavoritos(usuarioId)
  )

  useEffect(() => {

    const actualizar = () => {
      setFavoritos(obtenerFavoritos(usuarioId))
    }

    actualizar()

    window.addEventListener(
      EVENTO_FAVORITOS,
      actualizar
    )

    window.addEventListener('storage', actualizar)

    return () => {
      window.removeEventListener(
        EVENTO_FAVORITOS,
        actualizar
      )

      window.removeEventListener('storage', actualizar)
    }

  }, [usuarioId])

  const esFavorito = (productoId: number): boolean =>
    favoritos.includes(productoId)

  const alternar = (productoId: number) => {
    try {
      setFavoritos(
        alternarFavorito(usuarioId, productoId)
      )
    } catch {
      window.alert('No se pudo guardar el favorito.')
    }
  }

  return {
    favoritos,
    cantidadFavoritos: favoritos.length,
    esFavorito,
    alternar
  }
}