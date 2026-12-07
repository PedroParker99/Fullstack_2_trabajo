/*
 * AdminPanel.tsx — PÁGINA DEL PANEL DE ADMINISTRACIÓN (/admin)
 *
 * Solo entra el rol ADMIN (está protegida en App.tsx).
 * Funciona como una "mini app": a la izquierda el SidebarAdmin y a la derecha
 * la sección activa. El estado "activo" dice qué sección se muestra:
 * dashboard, pedidos, productos, clientes o descuentos.
 * No usa rutas distintas: cambia el contenido con un if/condicional según "activo".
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

// Título que se muestra arriba según la sección activa.
const titulos: Record<string, string> = {
  dashboard: 'Panel de control',
  productos: 'Gestión de productos',
  clientes: 'Gestión de clientes',
  pedidos: 'Gestión de pedidos',
  descuentos: 'Gestión de descuentos'
}

function AdminPanel() {
  const items = obtenerItemsAdmin()
  const [activo, setActivo] = useState('dashboard')
  const { usuario, cerrarSesion } = useSesion()
  const navigate = useNavigate()

  // Cierra la sesión y manda al inicio de la tienda.
  const salir = () => {
    cerrarSesion()
    navigate('/')
  }

  // Cambia la sección activa (la llama el menú lateral y los accesos rápidos del Dashboard).
  const cambiarSeccion = (seccion: string) => {
    setActivo(seccion)

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    })
  }

  const titulo = titulos[activo] ?? activo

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
                  Panel de administración
                </small>
              </div>

            </div>

            {/* Acciones del administrador */}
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
                    {usuario?.nombre ?? 'Administrador'}
                  </p>

                  <small className="text-white-50">
                    Administrador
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
                  onClick={() => cambiarSeccion('dashboard')}
                >
                  Administración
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
                  Gestión de la tienda
                </span>

                <h2 className="fw-bold mt-2 mb-2">
                  {titulo}
                </h2>

                <p className="text-muted mb-0">
                  Administra y controla las operaciones
                  de Villa del Globo.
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

                <span className="badge bg-primary">
                  <i className="bi bi-shield-check me-1"></i>
                  Acceso administrativo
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

            {activo === 'dashboard' ? (

              <Dashboard onIr={cambiarSeccion} />

            ) : activo === 'productos' ? (

              <SeccionProductos />

            ) : activo === 'clientes' ? (

              <SeccionClientes />

            ) : activo === 'pedidos' ? (

              <SeccionPedidos />

            ) : activo === 'descuentos' ? (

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
                  onClick={() => cambiarSeccion('dashboard')}
                >
                  Volver al panel de control
                </button>

              </div>

            )}

          </section>

          {/* Pie administrativo */}
          <footer className="text-center mt-4 py-3">

            <small className="text-muted">
              Villa del Globo © {new Date().getFullYear()}
              {' · '}
              Sistema de administración
            </small>

          </footer>

        </main>

      </div>

    </div>
  )
}

export default AdminPanel