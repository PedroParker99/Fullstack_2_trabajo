/*
 * SidebarAdmin.tsx — MENÚ LATERAL DEL PANEL ADMIN
 *
 * Dibuja las opciones (Dashboard, Pedidos, Productos, Clientes, Descuentos)
 * a partir de la lista "items" que viene de adminService.
 * No decide nada por sí mismo: cuando se aprieta una opción llama a
 * onSeleccionar(id) y AdminPanel es quien cambia la sección.
 * "activo" sirve para pintar de otro color la opción en la que estás.
 */
import type { ItemMenu } from '../../models/ItemMenu'

interface SidebarAdminProps {
  items: ItemMenu[]
  activo: string
  onSeleccionar: (id: string) => void
  onSalir: () => void
}

function SidebarAdmin({
  items,
  activo,
  onSeleccionar,
  onSalir
}: SidebarAdminProps) {

  return (
    <aside
      className="sidebar-admin d-flex flex-column flex-shrink-0 p-3 text-white"
      style={{
        backgroundColor: '#142f60'
      }}
    >

      {/* Encabezado del menú */}
      <div className="px-2 pt-3 pb-4">

        <div className="d-flex align-items-center gap-3">

          <div
            className="rounded-3 d-flex align-items-center justify-content-center"
            style={{
              width: '45px',
              height: '45px',
              backgroundColor: 'rgba(255,255,255,0.12)'
            }}
          >
            <i className="bi bi-shield-check fs-4"></i>
          </div>

          <div>
            <h6 className="fw-bold mb-1">
              Administración
            </h6>

            <small className="text-white-50">
              Gestión interna
            </small>
          </div>

        </div>

      </div>

      <hr className="border-light opacity-25 mt-0 mb-4" />

      {/* Título de navegación */}
      <small className="text-white-50 fw-semibold px-2 mb-3">
        MENÚ PRINCIPAL
      </small>

      {/* Opciones del panel */}
      <nav aria-label="Menú administrativo">

        <ul className="nav nav-pills flex-column gap-2">

          {items.map((item) => {

            const seleccionado = item.id === activo

            return (
              <li className="nav-item w-100" key={item.id}>

                <button
                  type="button"
                  className={`nav-link w-100 d-flex align-items-center
                    text-start rounded-3 px-3 py-3 text-white
                    ${seleccionado ? 'active shadow-sm' : ''}`}
                  style={{
                    backgroundColor: seleccionado
                      ? '#e6007e'
                      : 'transparent'
                  }}
                  aria-current={seleccionado ? 'page' : undefined}
                  onClick={() => onSeleccionar(item.id)}
                >

                  <i className={`bi ${item.icono} fs-5 me-3`}></i>

                  <span className="fw-medium flex-grow-1">
                    {item.etiqueta}
                  </span>

                  {seleccionado && (
                    <i className="bi bi-chevron-right small"></i>
                  )}

                </button>

              </li>
            )
          })}

        </ul>

      </nav>

      {/* Información administrativa */}
      <div className="mt-auto pt-5">

        <div
          className="rounded-3 p-3 mb-3"
          style={{
            backgroundColor: 'rgba(255,255,255,0.08)'
          }}
        >

          <div className="d-flex align-items-center gap-2 mb-2">

            <i className="bi bi-shield-lock"></i>

            <span className="small fw-semibold">
              Área administrativa
            </span>

          </div>

          <small className="text-white-50">
            Gestión de Villa del Globo
          </small>

        </div>

        <hr className="border-light opacity-25" />

        {/* Cerrar sesión */}
        <button
          type="button"
          className="btn btn-outline-light w-100 text-start rounded-3 py-3"
          onClick={onSalir}
        >

          <i className="bi bi-box-arrow-right me-3"></i>

          Cerrar sesión

        </button>

        <p className="text-center text-white-50 small mt-4 mb-2">
          Villa del Globo
        </p>

      </div>

    </aside>
  )
}

export default SidebarAdmin