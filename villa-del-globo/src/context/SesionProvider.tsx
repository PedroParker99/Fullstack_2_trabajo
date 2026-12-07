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

import {
  cargarSesion,
  guardarSesion,
  EVENTO_SESION_EXPIRADA,
  EVENTO_SESION_RENOVADA,
} from '../services/sesion'

import type { Sesion } from '../services/sesion'
import { revocarSesion } from '../services/api'
import { SesionContext } from './SesionContext'

export function SesionProvider({
  children,
}: {
  children: ReactNode
}) {

  const [sesion, setSesion] =
    useState<Sesion | null>(cargarSesion)

  const cambiarSesion = (nueva: Sesion | null) => {
    guardarSesion(nueva)
    setSesion(nueva)
  }

  useEffect(() => {

    const alExpirar = () => setSesion(null)

    const alRenovar = () => setSesion(cargarSesion())

    window.addEventListener(
      EVENTO_SESION_EXPIRADA,
      alExpirar
    )

    window.addEventListener(
      EVENTO_SESION_RENOVADA,
      alRenovar
    )

    return () => {

      window.removeEventListener(
        EVENTO_SESION_EXPIRADA,
        alExpirar
      )

      window.removeEventListener(
        EVENTO_SESION_RENOVADA,
        alRenovar
      )
    }

  }, [])

  const iniciarSesion = (
    token: string,
    usuario: Usuario,
    refreshToken: string
  ) => {

    cambiarSesion({
      token,
      usuario,
      refreshToken,
    })
  }

  const actualizarDatosSesion = (usuario: Usuario) => {

    const actual = cargarSesion()

    if (actual && actual.usuario.id === usuario.id) {
      cambiarSesion({
        ...actual,
        usuario,
      })
    }
  }

  const cerrarSesion = () => {

    const actual = cargarSesion()

    cambiarSesion(null)

    if (actual?.refreshToken) {

      void revocarSesion(actual.refreshToken)
        .catch((error) => {
          console.error(
            'No se pudo revocar la sesión en el servidor',
            error
          )
        })
    }
  }

  return (
    <SesionContext.Provider
      value={{
        usuario: sesion?.usuario ?? null,
        token: sesion?.token ?? null,
        iniciarSesion,
        actualizarDatosSesion,
        cerrarSesion,
      }}
    >
      {children}
    </SesionContext.Provider>
  )
}