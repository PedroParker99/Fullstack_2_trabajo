import { Outlet } from 'react-router'
import Navbar from './Navbar'
import Footer from './Footer'
import CarritoOffcanvas from './CarritoOffcanvas'
import BuscadorModal from './BuscadorModal'
import ScrollToTop from './ScrollToTop'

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