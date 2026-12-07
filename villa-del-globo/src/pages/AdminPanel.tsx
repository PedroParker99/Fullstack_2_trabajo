/*
 * AdminPanel.tsx — PANEL DE ADMINISTRACIÓN
 *
 * ADMIN: acceso completo a todas las secciones.
 * VENDEDOR: acceso de solo lectura a productos y pedidos.
 * CLIENTE: acceso restringido mediante RutaProtegida.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Dashboard from '../components/admin/Dashboard'
import SeccionClientes from '../components/admin/SeccionClientes'
import SeccionDescuentos from '../components/admin/SeccionDescuentos'
import SeccionPedidos from '../components/admin/SeccionPedidos'
import SeccionProductos from '../components/admin/SeccionProductos'
import SidebarAdmin from '../components/admin/SidebarAdmin'
import { useSesion } from '../hooks/useSesion'
import { obtenerItemsAdmin } from '../services/adminService'

// Títulos de las secciones.
const titulos: Record<string, string> = {
  dashboard: 'Panel de control',
  productos: 'Gestión de productos',
  clientes: 'Gestión de usuarios',
  pedidos: 'Gestión de pedidos',
  descuentos: 'Gestión de descuentos',
  informes: 'Informes'
}

function AdminPanel() {

  const { usuario, cerrarSesion } = useSesion()

  const esAdmin = usuario?.rol === 'ADMIN'
  const esVendedor = usuario?.rol === 'VENDEDOR'

  // Menú disponible según el rol.
  const items = obtenerItemsAdmin(
    usuario?.rol ?? 'CLIENTE'
  )

  // Sección inicial según el rol.
  const [seccionActiva, setActivo] = useState(
    esAdmin ? 'dashboard' : 'productos'
  )

  // Comprueba que la sección activa esté permitida.
  const activo = items.some(
    (item) => item.id === seccionActiva
  )
    ? seccionActiva
    : items[0]?.id ?? ''

  const navigate = useNavigate()

  // Cerrar sesión y regresar a la tienda.
  const salir = () => {
    cerrarSesion()
    navigate('/')
  }

  // Cambiar únicamente a secciones autorizadas.
  const cambiarSeccion = (seccion: string) => {

    if (!items.some((item) => item.id === seccion)) {
      return
    }

    setActivo(seccion)

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    })
  }

  const titulo = titulos[activo] ?? activo

  // Protección adicional del panel.
  if (!esAdmin && !esVendedor) {
    return (
      <main className="container py-5 text-center">

        <i className="bi bi-shield-lock fs-1 text-danger"></i>

        <h2 className="fw-bold mt-3">
          Acceso restringido
        </h2>

        <p className="text-muted">
          No tienes permisos para acceder a este panel.
        </p>

        <Link to="/" className="btn btn-rosa">
          Volver a la tienda
        </Link>

      </main>
    )
  }

  return (
    <div
      className="min-vh-100"
      style={{ backgroundColor: '#f4f6fa' }}
    >

      {/* Cabecera administrativa */}
      <header
        className="text-white shadow-sm"
        style={{
          backgroundColor: '#17469e',
          borderBottom: '4px solid #e6007e'
        }}
      >

        <div className="container-fluid px-3 px-lg-4 py-3">

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">

            {/* Logo e identidad */}
            <div className="d-flex align-items-center gap-3">

              <img
                src="/img/Villa_del_Globo_Mark.avif"
                alt="Villa del Globo"
                className="bg-white rounded-3 p-1"
                style={{
                  width: '58px',
                  height: '58px',
                  objectFit: 'contain'
                }}
              />

              <div>

                <h5 className="fw-bold mb-1">
                  Villa del Globo
                </h5>

                <small className="text-white-50">
                  {esAdmin
                    ? 'Panel de administración'
                    : 'Panel de vendedor'}
                </small>

              </div>

            </div>

            {/* Acciones del usuario */}
            <div className="d-flex flex-wrap align-items-center gap-3">

              <Link
                to="/"
                className="btn btn-outline-light btn-sm px-3 py-2"
              >
                <i className="bi bi-shop me-2"></i>
                Ver tienda
              </Link>

              <div className="d-flex align-items-center gap-2">

                <div
                  className="rounded-circle bg-white d-flex align-items-center justify-content-center"
                  style={{
                    width: '42px',
                    height: '42px',
                    color: '#17469e'
                  }}
                >
                  <i className="bi bi-person-fill fs-5"></i>
                </div>

                <div>

                  <p className="small fw-bold mb-0">
                    {usuario?.nombre ?? (
                      esAdmin ? 'Administrador' : 'Vendedor'
                    )}
                  </p>

                  <small className="text-white-50">
                    {esAdmin ? 'Administrador' : 'Vendedor'}
                  </small>

                </div>

              </div>

            </div>

          </div>

        </div>

      </header>

      {/* Menú lateral y contenido */}
      <div className="d-flex flex-column flex-md-row">

        <SidebarAdmin
          items={items}
          activo={activo}
          onSeleccionar={cambiarSeccion}
          onSalir={salir}
        />

        <main
          className="flex-grow-1 p-3 p-lg-4"
          style={{
            minWidth: 0,
            minHeight: '85vh'
          }}
        >

          {/* Navegación */}
          <nav aria-label="breadcrumb">

            <ol className="breadcrumb small mb-3">

              <li className="breadcrumb-item">

                <button
                  type="button"
                  className="btn btn-link text-rosa p-0 text-decoration-none small"
                  onClick={() =>
                    cambiarSeccion(
                      esAdmin ? 'dashboard' : 'productos'
                    )
                  }
                >
                  {esAdmin ? 'Administración' : 'Vendedor'}
                </button>

              </li>

              <li
                className="breadcrumb-item active"
                aria-current="page"
              >
                {titulo}
              </li>

            </ol>

          </nav>

          {/* Encabezado de la sección */}
          <div className="bg-white border rounded-4 shadow-sm p-4 mb-4">

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">

              <div>

                <span className="text-rosa small fw-bold text-uppercase">

                  {esAdmin
                    ? 'Gestión de la tienda'
                    : 'Consulta de la tienda'}

                </span>

                <h2 className="fw-bold mt-2 mb-2">
                  {titulo}
                </h2>

                <p className="text-muted mb-0">

                  {esAdmin
                    ? 'Administra y controla las operaciones de Villa del Globo.'
                    : 'Consulta los productos y pedidos de Villa del Globo.'}

                </p>

              </div>

              <div className="text-md-end">

                <p className="text-muted small mb-1">

                  <i className="bi bi-calendar3 me-2"></i>

                  {new Date().toLocaleDateString('es-CL', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}

                </p>

                <span
                  className={`badge ${
                    esAdmin ? 'bg-primary' : 'bg-secondary'
                  }`}
                >

                  <i className="bi bi-shield-check me-1"></i>

                  {esAdmin
                    ? 'Acceso administrativo'
                    : 'Acceso de solo lectura'}

                </span>

              </div>

            </div>

          </div>

          {/* Contenido dinámico */}
          <section
            className="bg-white border rounded-4 shadow-sm p-3 p-lg-4"
            style={{
              minWidth: 0,
              overflowX: 'auto'
            }}
          >

            {esAdmin && activo === 'dashboard' ? (

              <Dashboard onIr={cambiarSeccion} />

            ) : activo === 'productos' ? (

              <SeccionProductos
                key={usuario?.rol}
                soloLectura={!esAdmin}
              />

            ) : esAdmin && activo === 'clientes' ? (

              <SeccionClientes />

            ) : activo === 'pedidos' ? (

              <SeccionPedidos
                key={usuario?.rol}
                soloLectura={!esAdmin}
              />

            ) : esAdmin && activo === 'descuentos' ? (

              <SeccionDescuentos />

            ) : (

              <div className="text-center py-5">

                <i className="bi bi-tools fs-1 text-muted"></i>

                <h4 className="fw-bold mt-3">
                  {titulo}
                </h4>

                <p className="text-muted">
                  Sección en desarrollo.
                </p>

                <button
                  type="button"
                  className="btn btn-rosa"
                  onClick={() =>
                    cambiarSeccion(
                      esAdmin ? 'dashboard' : 'productos'
                    )
                  }
                >

                  {esAdmin
                    ? 'Volver al panel de control'
                    : 'Volver a productos'}

                </button>

              </div>

            )}

          </section>

          {/* Pie administrativo */}
          <footer className="text-center mt-4 py-3">

            <small className="text-muted">

              Villa del Globo © {new Date().getFullYear()}
              {' · '}

              {esAdmin
                ? 'Sistema de administración'
                : 'Sistema de consulta para vendedores'}

            </small>

          </footer>

        </main>

      </div>

    </div>
  )
}

export default AdminPanel