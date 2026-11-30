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