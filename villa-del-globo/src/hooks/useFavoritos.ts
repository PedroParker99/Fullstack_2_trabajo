/*
 * useFavoritos.ts — HOOK DE LOS PRODUCTOS FAVORITOS (EL CORAZÓN)
 *
 * Los favoritos se guardan en el navegador (localStorage), separados por usuario,
 * usando las funciones de favoritoService.
 * Escucha un evento propio (EVENTO_FAVORITOS) para que, si marcas un corazón en una
 * tarjeta, todas las demás tarjetas y el perfil se enteren y se actualicen.
 */
import { useEffect, useState } from 'react'
import { useSesion } from './useSesion'

import {
  obtenerFavoritos,
  alternarFavorito,
  EVENTO_FAVORITOS
} from '../services/favoritoService'

export function useFavoritos() {

  const { usuario } = useSesion()
  // Si no hay sesión, usuarioId queda null (se usa una lista de "invitado").
  const usuarioId = usuario?.id ?? null

  const [favoritos, setFavoritos] = useState<number[]>(
    () => obtenerFavoritos(usuarioId)
  )

  // Cada vez que cambia el usuario, vuelvo a leer sus favoritos y me suscribo a los eventos.
  // El return de adentro "limpia" las suscripciones para no dejarlas repetidas.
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

  // Pregunta: ¿este producto está en mis favoritos?
  const esFavorito = (productoId: number): boolean =>
    favoritos.includes(productoId)

  // Si estaba lo saca; si no estaba lo agrega.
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