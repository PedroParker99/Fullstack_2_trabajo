/*
 * ScrollToTop.tsx — VOLVER ARRIBA AL CAMBIAR DE PÁGINA
 *
 * Problema que arregla: como la app no recarga la página al navegar,
 * el navegador se quedaba en la misma altura (por ejemplo, abajo del todo).
 * Este componente no dibuja nada (devuelve null): solo sube la pantalla
 * cada vez que cambia la ruta o la búsqueda (?buscar=...).
 */
import { useEffect } from 'react'
import { useLocation } from 'react-router'

// useLocation me da la dirección actual: pathname = "/coleccion", search = "?buscar=globo"
function ScrollToTop() {
  const { pathname, search } = useLocation()

  // useEffect con [pathname, search]: se ejecuta cada vez que cambia alguno de los dos.
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    })
  }, [pathname, search])

  return null
}

export default ScrollToTop