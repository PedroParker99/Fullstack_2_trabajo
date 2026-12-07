/*
 * Layout.tsx — EL "MOLDE" QUE COMPARTEN TODAS LAS PÁGINAS DE LA TIENDA
 *
 * En vez de poner el Navbar y el Footer en cada página, los pongo una sola vez aquí.
 * <Outlet /> es el "hueco" donde React Router pone la página que toca
 * (Home, Carrito, Perfil, etc.) según la URL.
 *
 * También deja montados el carrito lateral (CarritoOffcanvas) y el buscador
 * (BuscadorModal), que se abren desde el Navbar con Bootstrap.
 */
import { Outlet } from 'react-router'
import Navbar from './Navbar'
import Footer from './Footer'
import CarritoOffcanvas from './CarritoOffcanvas'
import BuscadorModal from './BuscadorModal'
import ScrollToTop from './ScrollToTop'

// El <> </> es un "fragmento": sirve para devolver varios elementos juntos
// sin agregar un div extra a la página.
function Layout() {
  return (
    <>
      <ScrollToTop />

      <div className="page-wrapper">
        <Navbar />

        <Outlet />

        <Footer />
      </div>

      <CarritoOffcanvas />
      <BuscadorModal />
    </>
  )
}

export default Layout