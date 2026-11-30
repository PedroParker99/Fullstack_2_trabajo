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