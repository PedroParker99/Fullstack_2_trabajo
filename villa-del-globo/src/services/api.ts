/*
 * api.ts — LA CONFIGURACIÓN DE AXIOS (CÓMO EL FRONTEND HABLA CON EL BACKEND)
 *
 * Axios es la librería que usamos para hacer peticiones HTTP (GET, POST, PUT...).
 * Como tenemos 5 microservicios y cada uno corre en su propio puerto,
 * creo un "cliente" de Axios para cada uno:
 *   apiProductos   -> http://localhost:8081/api  (ms_producto)
 *   apiPedidos     -> http://localhost:8083/api  (ms_pedido)
 *   apiDirecciones -> http://localhost:8086/api  (ms_direccion)
 *   apiUsuarios    -> http://localhost:8087/api  (ms_usuario)
 *   apiCupones     -> http://localhost:8088/api  (ms_cupon)
 * Luego, a todos les agrego los mismos "interceptores" (ver más abajo):
 * uno pone el token en cada petición y el otro cierra la sesión si llega un 401.
 * Si el profe pide cambiar un puerto, se cambia aquí y en el application.properties.
 */
import axios from 'axios'
import type { AxiosInstance } from 'axios'
import { EVENTO_SESION_EXPIRADA, guardarSesion, obtenerToken } from './sesion'

// Un cliente de Axios por cada microservicio (cada uno corre en su propio puerto).
export const apiProductos = axios.create({
  baseURL: 'http://localhost:8081/api',
  timeout: 5000,
})

export const apiUsuarios = axios.create({
  baseURL: 'http://localhost:8087/api',
  timeout: 5000,
})

export const apiPedidos = axios.create({
  baseURL: 'http://localhost:8083/api',
  timeout: 5000,
})

export const apiDirecciones = axios.create({
  baseURL: 'http://localhost:8086/api',
  timeout: 5000,
})

export const apiCupones = axios.create({
  baseURL: 'http://localhost:8088/api',
  timeout: 5000,
})

// Interceptores: código que Axios ejecuta en TODAS las peticiones de un cliente,
// así no hay que repetirlo en cada servicio.
const agregarInterceptores = (cliente: AxiosInstance) => {
  // 1) Antes de enviar: si hay sesión, adjunta el token.
  //    Formato estándar: "Authorization: Bearer <token>"
  cliente.interceptors.request.use((config) => {
    const token = obtenerToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  // 2) Al recibir la respuesta: si el backend dice 401 a una petición que
  //    llevaba token, el token ya no sirve (venció o fue alterado): se cierra la sesión.
  //    (Un 401 del login sin token es solo "contraseña incorrecta" y no entra aquí.)
  cliente.interceptors.response.use(
    (respuesta) => respuesta,
    (error) => {
      if (axios.isAxiosError(error) &&
          error.response?.status === 401 &&
          error.config?.headers?.Authorization) {
        guardarSesion(null)
        window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA))
      }
      return Promise.reject(error)
    }
  )
}

;[apiProductos, apiUsuarios, apiPedidos, apiDirecciones, apiCupones].forEach(agregarInterceptores)