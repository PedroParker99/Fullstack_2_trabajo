/*
 * SesionContext.ts — LA "CAJA" COMPARTIDA DE LA SESIÓN
 *
 * Igual que el del carrito, pero para saber quién está conectado.
 * Define qué datos y funciones de la sesión pueden usar los componentes.
 * El valor real lo pone SesionProvider.tsx y se lee con el hook useSesion().
 */
import { createContext } from 'react'
import type { Usuario } from '../models/Usuario'

export interface SesionContextType {
  usuario: Usuario | null
  token: string | null
  // Después del login: guarda el token y los datos del usuario.
  iniciarSesion: (token: string, usuario: Usuario) => void
  // Después de editar el perfil: cambia los datos, conserva el token.
  actualizarDatosSesion: (usuario: Usuario) => void
  cerrarSesion: () => void
}

export const SesionContext = createContext<SesionContextType | undefined>(undefined)