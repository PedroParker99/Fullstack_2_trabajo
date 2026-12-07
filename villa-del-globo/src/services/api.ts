/*
 * api.ts — CONFIGURACIÓN DE AXIOS
 *
 * API versionada: /api/v1
 *
 * apiProductos   -> http://localhost:8081/api/v1
 * apiPedidos     -> http://localhost:8083/api/v1
 * apiDirecciones -> http://localhost:8086/api/v1
 * apiUsuarios    -> http://localhost:8087/api/v1
 * apiCupones     -> http://localhost:8088/api/v1
 *
 * Incluye autenticación JWT, renovación automática
 * del token y reintento de peticiones.
 */

import axios from 'axios'

import type {
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios'

import type {
  RespuestaLogin,
} from '../models/RespuestaLogin'

import {
  EVENTO_SESION_EXPIRADA,
  EVENTO_SESION_RENOVADA,
  cargarSesion,
  guardarSesion,
  obtenerToken,
} from './sesion'

// VERSIONADO DE LOS MICROSERVICIOS.

export const apiProductos = axios.create({
  baseURL: 'http://localhost:8081/api/v1',
  timeout: 5000,
})

export const apiUsuarios = axios.create({
  baseURL: 'http://localhost:8087/api/v1',
  timeout: 5000,
})

export const apiPedidos = axios.create({
  baseURL: 'http://localhost:8083/api/v1',
  timeout: 5000,
})

export const apiDirecciones = axios.create({
  baseURL: 'http://localhost:8086/api/v1',
  timeout: 5000,
})

export const apiCupones = axios.create({
  baseURL: 'http://localhost:8088/api/v1',
  timeout: 5000,
})

// Cliente independiente para renovar y cerrar sesión.
// No utiliza interceptores de renovación.

const apiSesion = axios.create({
  baseURL: 'http://localhost:8087/api/v1',
  timeout: 5000,
})

// CONFIGURACIÓN DE PETICIONES.

type ConfigPeticion = InternalAxiosRequestConfig & {
  reintentado?: boolean
  usuarioSesionId?: number
}

// Evita renovar varias veces simultáneamente.

let renovacionPendiente: Promise<string> | null = null

// EXPIRAR SESIÓN.

const expirarSesion = () => {

  guardarSesion(null)

  window.dispatchEvent(
    new Event(EVENTO_SESION_EXPIRADA)
  )
}

// RENOVAR TOKEN JWT.

export const renovarToken = (): Promise<string> => {

  if (renovacionPendiente) {

    return renovacionPendiente
  }

  const sesion = cargarSesion()

  if (!sesion?.refreshToken) {

    expirarSesion()

    return Promise.reject(
      new Error('No existe una sesión renovable')
    )
  }

  const refreshOriginal = sesion.refreshToken

  renovacionPendiente = apiSesion

    .post<RespuestaLogin>('/usuarios/renovar', {

      refreshToken: refreshOriginal,

    })

    .then(({ data }) => {

      // Evita recuperar una sesión cerrada
      // durante la renovación.

      if (
        cargarSesion()?.refreshToken !== refreshOriginal
      ) {

        void apiSesion.post('/usuarios/logout', {

          refreshToken: data.refreshToken,

        }).catch(() => {})

        throw new Error('La sesión cambió')
      }

      guardarSesion(data)

      window.dispatchEvent(
        new Event(EVENTO_SESION_RENOVADA)
      )

      return data.token

    })

    .catch((error) => {

      if (
        axios.isAxiosError(error) &&
        error.response?.status === 401 &&
        cargarSesion()?.refreshToken === refreshOriginal
      ) {

        expirarSesion()
      }

      throw error

    })

    .finally(() => {

      renovacionPendiente = null

    })

  return renovacionPendiente
}

// REVOCAR REFRESH TOKEN AL CERRAR SESIÓN.

export const revocarSesion = async (
  refreshToken: string
): Promise<void> => {

  await apiSesion.post('/usuarios/logout', {

    refreshToken,

  })
}

// INTERCEPTORES AXIOS.

const agregarInterceptores = (
  cliente: AxiosInstance
) => {

  // Adjuntar JWT a las peticiones.

  cliente.interceptors.request.use(
    (config: ConfigPeticion) => {

      // Login y registro público
      // no necesitan autenticación.

      if (
        cliente === apiUsuarios &&
        config.method === 'post' &&
        ['/usuarios/login', '/usuarios'].includes(
          config.url ?? ''
        )
      ) {

        return config
      }

      const sesion = cargarSesion()
      const token = obtenerToken()

      if (token && sesion) {

        config.headers.Authorization =
          `Bearer ${token}`

        config.usuarioSesionId =
          sesion.usuario.id
      }

      return config

    }
  )

  // Renovar automáticamente cuando el backend
  // rechaza el access token con un 401.

  cliente.interceptors.response.use(

    (respuesta) => respuesta,

    async (error) => {

      if (!axios.isAxiosError(error)) {

        return Promise.reject(error)
      }

      const original =
        error.config as ConfigPeticion | undefined

      if (
        error.response?.status !== 401 ||
        !original ||
        !original.headers.Authorization ||
        original.reintentado
      ) {

        return Promise.reject(error)
      }

      const sesion = cargarSesion()

      if (
        !sesion ||
        sesion.usuario.id !== original.usuarioSesionId
      ) {

        return Promise.reject(error)
      }

      original.reintentado = true

      try {

        // Si otra petición ya renovó el token,
        // reutilizamos el nuevo JWT.

        const token =
          original.headers.Authorization !==
          `Bearer ${sesion.token}`
            ? sesion.token
            : await renovarToken()

        if (
          cargarSesion()?.usuario.id !==
          original.usuarioSesionId
        ) {

          return Promise.reject(error)
        }

        original.headers.Authorization =
          `Bearer ${token}`

        return cliente.request(original)

      } catch (errorRenovacion) {

        return Promise.reject(errorRenovacion)

      }
    }
  )
}

// APLICAR INTERCEPTORES A LOS CINCO MICROSERVICIOS.

;[
  apiProductos,
  apiUsuarios,
  apiPedidos,
  apiDirecciones,
  apiCupones,
].forEach(agregarInterceptores)