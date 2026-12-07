/*
 * useSesion.ts — ATAJO PARA USAR LA SESIÓN
 *
 * Igual que useCarrito, pero con el SesionContext.
 * Uso: const { usuario, cerrarSesion } = useSesion()
 * Si usuario es null, significa que nadie ha iniciado sesión.
 */
import { useContext } from 'react'
import { SesionContext } from '../context/SesionContext'

export function useSesion() {
  const contexto = useContext(SesionContext)

  if (!contexto) {
    throw new Error('useSesion debe usarse dentro de un SesionProvider')
  }

  return contexto
}
