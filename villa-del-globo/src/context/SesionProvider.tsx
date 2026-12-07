/*
 * SesionProvider.tsx — EL QUE MANEJA LA SESIÓN (LOGIN, TOKEN Y LOGOUT)
 *
 * Guarda la sesión = { token, usuario } en un useState y en localStorage.
 * Cosas importantes para el examen:
 *   - iniciarSesion(token, usuario): se llama después del login o del registro.
 *   - actualizarDatosSesion(usuario): cuando editas tu perfil (el token no cambia).
 *   - cerrarSesion(): borra todo.
 *   - Si el backend responde 401 (token vencido o falso), Axios lanza un evento
 *     y aquí se escucha para cerrar la sesión sola.
 *   - También hay un temporizador que cierra la sesión cuando vence el token.
 */
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Usuario } from '../models/Usuario'
import { cargarSesion, EVENTO_SESION_EXPIRADA, guardarSesion } from '../services/sesion'
import type { Sesion } from '../services/sesion'
import { leerToken } from '../utils/jwt'
import { SesionContext } from './SesionContext'

export function SesionProvider({ children }: { children: ReactNode }) {
  // Carga perezosa: si el navegador se recarga, el usuario sigue conectado
  // (mientras su token no haya vencido).
  const [sesion, setSesion] = useState<Sesion | null>(cargarSesion)

  // Guarda en localStorage AL MISMO TIEMPO que cambia el estado (no en un useEffect),
  // para que Axios ya tenga el token en la primera petición después del login.
  const cambiarSesion = (nueva: Sesion | null) => {
    guardarSesion(nueva)
    setSesion(nueva)
  }

  // Si Axios recibió un 401 con token, el interceptor avisa con este evento.
  useEffect(() => {
    const alExpirar = () => setSesion(null)
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
  }, [])

  // Cierra la sesión sola cuando llega la hora de vencimiento del token.
  useEffect(() => {
    if (!sesion) return
    const vence = leerToken(sesion.token)?.exp ?? 0
    const msRestantes = vence * 1000 - Date.now()
    const temporizador = setTimeout(() => {
      guardarSesion(null)
      setSesion(null)
    }, Math.max(0, msRestantes))
    return () => clearTimeout(temporizador)
  }, [sesion])

  return (
    <SesionContext.Provider
      value={{
        usuario: sesion?.usuario ?? null,
        token: sesion?.token ?? null,
        iniciarSesion: (token: string, usuario: Usuario) => cambiarSesion({ token, usuario }),
        actualizarDatosSesion: (usuario: Usuario) => {
          if (sesion) cambiarSesion({ ...sesion, usuario })
        },
        cerrarSesion: () => cambiarSesion(null),
      }}
    >
      {children}
    </SesionContext.Provider>
  )
}