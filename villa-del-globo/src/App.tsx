/*
 * App.tsx — EL MAPA DE PÁGINAS (RUTAS) DE LA TIENDA
 *
 * Aquí se decide qué página se muestra según la dirección (URL) del navegador.
 * Por ejemplo: "/carrito" muestra Carrito, "/perfil" muestra Perfil, etc.
 *
 * Ideas clave para estudiar:
 * - <Route element={<Layout />}> agrupa las páginas que llevan Navbar y Footer.
 * - ":tematica" es un "parámetro": /coleccion/bluey y /coleccion/minecraft
 *   usan la MISMA página Coleccion, pero cada una lee su temática.
 * - path="*" atrapa cualquier dirección que no exista (página 404).
 * - <RutaProtegida> es un "guardia": si no iniciaste sesión, te manda a /ingresar.
 *   El panel admin además pide el rol ADMIN.
 *
 * Si el profe pide agregar una página nueva: se crea el componente en pages/
 * y se agrega aquí un <Route path="..." element={<MiPagina />} />.
 */
import { Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import Coleccion from './pages/Coleccion'
import Carrito from './pages/Carrito'
import Checkout from './pages/Checkout'
import Registro from './pages/Registro'
import Ingresar from './pages/Ingresar'
import Perfil from './pages/Perfil'
import AdminPanel from './pages/AdminPanel'
import NoEncontrada from './pages/NoEncontrada'
import RutaProtegida from './components/RutaProtegida'

function App() {
  return (
    <Routes>

      {/* Rutas de la tienda */}
      <Route element={<Layout />}>

        <Route index element={<Home />} />

        <Route
          path="coleccion"
          element={<Coleccion />}
        />

        <Route
          path="coleccion/:tematica"
          element={<Coleccion />}
        />

        <Route
          path="packs"
          element={<Coleccion />}
        />

        <Route
          path="carrito"
          element={<Carrito />}
        />

        <Route
          path="checkout"
          element={
            <RutaProtegida>
              <Checkout />
            </RutaProtegida>
          }
        />

        <Route
          path="registro"
          element={<Registro />}
        />

        <Route
          path="ingresar"
          element={<Ingresar />}
        />

        <Route
          path="perfil"
          element={
            <RutaProtegida>
              <Perfil />
            </RutaProtegida>
          }
        />

        <Route
          path="*"
          element={<NoEncontrada />}
        />

      </Route>

      {/* Panel disponible para ADMIN y VENDEDOR */}
      <Route
        path="admin"
        element={
          <RutaProtegida roles={['ADMIN', 'VENDEDOR']}>
            <AdminPanel />
          </RutaProtegida>
        }
      />

    </Routes>
  )
}

export default App