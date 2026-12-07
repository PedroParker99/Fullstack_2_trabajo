/*
 * RutaProtegida.tsx — EL "GUARDIA" DE LAS PÁGINAS PRIVADAS
 *
 * Envuelve páginas como Checkout, Perfil y AdminPanel (ver App.tsx).
 * Revisa la sesión ANTES de mostrar la página:
 *   - Si no hay sesión  -> te manda a /ingresar (y recuerda a dónde querías ir).
 *   - Si falta el rol   -> te manda al inicio (por ejemplo, un CLIENTE que entra a /admin).
 *   - Si todo está bien -> muestra la página (children).
 * Ojo: esto protege la PANTALLA. La seguridad de verdad está en el backend,
 * que revisa el token en cada petición (si no, responde 401 o 403).
 */
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useSesion } from '../hooks/useSesion'

interface RutaProtegidaProps {
  children: ReactNode
  // Si se indica, además de iniciar sesión hay que tener ese rol (por ejemplo 'ADMIN').
  rol?: string
}

// Envuelve una página que necesita sesión.
// - Sin sesión: lleva a /ingresar y recuerda a qué página quería ir.
// - Con sesión, pero sin el rol pedido: lleva al inicio.
function RutaProtegida({ children, rol }: RutaProtegidaProps) {
  const { usuario } = useSesion()
  const ubicacion = useLocation()

  if (!usuario) {
    return <Navigate to="/ingresar" replace state={{ desde: ubicacion.pathname }} />
  }

  if (rol && usuario.rol !== rol) {
    return <Navigate to="/" replace />
  }

  return children
}

export default RutaProtegida