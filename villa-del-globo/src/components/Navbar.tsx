/*
 * Navbar.tsx — LA BARRA DE ARRIBA DE LA TIENDA
 *
 * Contiene: logo, buscador, menú "Mi cuenta", el ícono del carrito con su
 * contador y el menú de navegación con el mega-menú de temáticas.
 * Lee dos "contextos":
 *   - useCarrito -> para saber cuántos productos hay (el numerito del carrito).
 *   - useSesion  -> para saber si hay alguien conectado y mostrar su nombre,
 *                   el botón "Cerrar sesión" o el acceso al panel admin.
 */
import { Link, NavLink } from "react-router";
import { useCarrito } from "../hooks/useCarrito";
import { useSesion } from "../hooks/useSesion";
import { obtenerTematicasMenu } from "../services/tematicaService";
import { crearSlug } from "../utils/texto";

// Las temáticas del mega-menú vienen de tematicaService (3 columnas de nombres).
// Se calculan una vez, fuera del componente, porque no cambian.
const tematicas = obtenerTematicasMenu();

// cantidadTotal = suma de unidades del carrito (lo muestra el globito rojo).
function Navbar() {
  const { cantidadTotal } = useCarrito();
  const { usuario, cerrarSesion } = useSesion();

  return (
    <header className="vdg-header">

      {/* BARRA SUPERIOR */}
      <div className="vdg-barra-superior">
        <i className="bi bi-balloon-heart me-2"></i>
        ¡Todo lo que necesitas para tus fiestas y celebraciones!
      </div>

      {/* CABECERA PRINCIPAL */}
      <div className="container vdg-cabecera">

        {/* LOGO */}
        <Link to="/" className="vdg-logo">
          <img
            src="/img/Villa_del_Globo_Mark.avif"
            alt="Villa del Globo"
          />
        </Link>

        {/* BUSCADOR */}
        <button
          type="button"
          className="vdg-buscador"
          data-bs-toggle="modal"
          data-bs-target="#modalBuscador"
          aria-label="Buscar productos"
        >
          <span>¿Qué estás buscando?</span>
          <i className="bi bi-search"></i>
        </button>

        {/* ACCESOS DE USUARIO */}
        <div className="vdg-acciones">

          {/* MI CUENTA */}
          <div className="dropdown">
            <button
              type="button"
              className="vdg-accion"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              aria-label="Mi cuenta"
            >
              <i
                className={`bi ${
                  usuario ? "bi-person-check" : "bi-person"
                }`}
              ></i>
              <span>Mi cuenta</span>
            </button>

            <ul className="dropdown-menu dropdown-menu-end shadow border-0 p-3 vdg-menu-cuenta">

              <li className="mb-2">
                <small className="text-muted">
                  {usuario ? "¡Hola de nuevo!" : "¡Bienvenido a!"}
                </small>

                <h6 className="fw-bold mb-1">
                  {usuario
                    ? `${usuario.nombre} ${usuario.apellido}`
                    : "Villa del Globo"}
                </h6>

                {usuario && (
                  <small className="text-muted">
                    {usuario.correo}
                  </small>
                )}
              </li>

              <li>
                <hr className="dropdown-divider" />
              </li>

              {usuario ? (
                <>
                  <li>
                    <Link
                      to="/perfil"
                      className="dropdown-item rounded py-2"
                    >
                      <i className="bi bi-person me-2"></i>
                      Mi perfil
                    </Link>
                  </li>

                  <li>
                    <button
                      type="button"
                      className="dropdown-item text-danger rounded py-2"
                      onClick={cerrarSesion}
                    >
                      <i className="bi bi-box-arrow-right me-2"></i>
                      Cerrar sesión
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      to="/ingresar"
                      className="btn btn-rosa w-100 mb-2"
                    >
                      Iniciar sesión
                    </Link>
                  </li>

                  <li>
                    <Link
                      to="/registro"
                      className="dropdown-item text-center small"
                    >
                      Crear una cuenta
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* CARRITO */}
          <button
            type="button"
            className="vdg-accion position-relative"
            data-bs-toggle="offcanvas"
            data-bs-target="#offcanvasCarrito"
            aria-controls="offcanvasCarrito"
            aria-label="Ver carrito"
          >
            <div className="position-relative">
              <i className="bi bi-bag"></i>

              <span className="vdg-contador">
                {cantidadTotal}
              </span>
            </div>

            <span>Mi carrito</span>
          </button>

        </div>
      </div>

      {/* MENÚ DE NAVEGACIÓN */}
      <nav className="navbar navbar-expand-lg vdg-navegacion">
        <div className="container">

          <button
            className="navbar-toggler mx-auto"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#menuPrincipal"
            aria-controls="menuPrincipal"
            aria-expanded="false"
            aria-label="Abrir menú"
          >
            <i className="bi bi-list me-2"></i>
            Menú de navegación
          </button>

          <div
            className="collapse navbar-collapse justify-content-center"
            id="menuPrincipal"
          >
            <ul className="navbar-nav align-items-lg-center">

              <li className="nav-item">
                <NavLink className="nav-link" to="/" end>
                  Inicio
                </NavLink>
              </li>

              {/* MEGAMENÚ */}
              <li className="nav-item dropdown vdg-mega-dropdown">

                <button
                  type="button"
                  className="nav-link dropdown-toggle"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Temáticas
                </button>

                <div className="dropdown-menu vdg-mega-menu">

                  <div className="vdg-mega-titulo">
                    Encuentra tu temática favorita
                  </div>

                  <div className="row g-3">
                    {tematicas.map((columna, indice) => (
                      <div
                        className="col-12 col-lg-4"
                        key={indice}
                      >
                        <ul className="list-unstyled mb-0">
                          {columna.map((nombre) => (
                            <li key={nombre}>
                              <Link
                                to={`/coleccion/${crearSlug(nombre)}`}
                                className="dropdown-item"
                              >
                                {nombre}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div className="border-top mt-3 pt-3 text-center">
                    <Link
                      to="/coleccion"
                      className="btn btn-rosa px-4"
                    >
                      Ver todas las temáticas
                    </Link>
                  </div>

                </div>
              </li>

              <li className="nav-item">
                <NavLink className="nav-link" to="/coleccion" end>
                  Nuestra tienda
                </NavLink>
              </li>

              <li className="nav-item">
                <NavLink className="nav-link" to="/packs">
                  Packs de decoración
                </NavLink>
              </li>

            </ul>
          </div>
        </div>
      </nav>

    </header>
  );
}

export default Navbar;
