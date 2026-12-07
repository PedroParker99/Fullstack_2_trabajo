/*
 * Footer.tsx — EL PIE DE PÁGINA
 *
 * Muestra la información de la tienda, enlaces, "Mi cuenta" y contacto.
 * Usa la sesión para cambiar los enlaces de "Mi cuenta": si estás conectado
 * te muestra tu perfil; si no, los enlaces para ingresar o registrarte.
 */
import { Link } from 'react-router'
import { useSesion } from '../hooks/useSesion'

// Lista de enlaces de la columna "Nuestra tienda". La guardo en un arreglo
// para dibujarlos con .map() en vez de escribir cada <Link> a mano.
const enlacesTienda = [
  { texto: 'Inicio', ruta: '/' },
  { texto: 'Nuestra tienda', ruta: '/coleccion' },
  { texto: 'Packs de decoración', ruta: '/packs' },
  { texto: 'Carrito de compras', ruta: '/carrito' },
]

// anio: el año actual, para que el "© 2026" se actualice solo.
function Footer() {

  const { usuario } = useSesion()
  const anio = new Date().getFullYear()

  return (
    <footer
      className="text-white mt-5"
      style={{
        backgroundColor: '#17469e',
        borderTop: '5px solid #e6007e'
      }}
    >

      <div className="container pt-5 pb-3">

        <div className="row g-4 g-lg-5">

          {/* IDENTIDAD DE LA TIENDA */}
          <div className="col-12 col-md-6 col-lg-3">

            <img
              src="/img/Villa_del_Globo_Mark.avif"
              alt="Villa del Globo"
              className="bg-white rounded-3 p-2 mb-3"
              style={{
                width: '180px',
                maxWidth: '100%',
                height: 'auto'
              }}
            />

            <p className="text-white-50 small lh-lg mb-3">
              Todo lo que necesitas para crear celebraciones
              inolvidables. Encuentra globos, cotillón,
              decoración y tus personajes favoritos.
            </p>

            <p className="small fw-semibold mb-0">
              <i className="bi bi-balloon-heart me-2"></i>
              ¡Celebra con Villa del Globo!
            </p>

          </div>

          {/* NUESTRA TIENDA */}
          <div className="col-6 col-md-6 col-lg-3">

            <h5 className="fw-bold mb-4">
              Nuestra tienda
            </h5>

            <ul className="list-unstyled d-grid gap-3">

              {enlacesTienda.map((enlace) => (
                <li key={enlace.ruta}>

                  <Link
                    to={enlace.ruta}
                    className="link-light text-decoration-none small"
                  >
                    <i className="bi bi-chevron-right me-2"></i>
                    {enlace.texto}
                  </Link>

                </li>
              ))}

            </ul>

          </div>

          {/* MI CUENTA */}
          <div className="col-6 col-md-6 col-lg-3">

            <h5 className="fw-bold mb-4">
              Mi cuenta
            </h5>

            <ul className="list-unstyled d-grid gap-3">

              {usuario ? (
                <li>
                  <Link
                    to="/perfil"
                    className="link-light text-decoration-none small"
                  >
                    <i className="bi bi-person me-2"></i>
                    Mi perfil
                  </Link>
                </li>
              ) : (
                <>

                  <li>
                    <Link
                      to="/ingresar"
                      className="link-light text-decoration-none small"
                    >
                      <i className="bi bi-person me-2"></i>
                      Iniciar sesión
                    </Link>
                  </li>

                  <li>
                    <Link
                      to="/registro"
                      className="link-light text-decoration-none small"
                    >
                      <i className="bi bi-person-plus me-2"></i>
                      Crear cuenta
                    </Link>
                  </li>

                </>
              )}

              <li>
                <Link
                  to={usuario ? '/perfil' : '/ingresar'}
                  className="link-light text-decoration-none small"
                >
                  <i className="bi bi-box-seam me-2"></i>
                  Compras y direcciones
                </Link>
              </li>

              <li>
                <Link
                  to="/carrito"
                  className="link-light text-decoration-none small"
                >
                  <i className="bi bi-bag me-2"></i>
                  Mi carrito
                </Link>
              </li>

            </ul>

          </div>

          {/* CONTACTO */}
          <div className="col-12 col-md-6 col-lg-3">

            <h5 className="fw-bold mb-4">
              Contáctanos
            </h5>

            <ul className="list-unstyled d-grid gap-3">

              <li>
                <a
                  href="tel:+56979099900"
                  className="link-light text-decoration-none small"
                >
                  <i className="bi bi-telephone me-2"></i>
                  +56 9 7909 9900
                </a>
              </li>

              <li>
                <a
                  href="mailto:villadelglobospa@gmail.com"
                  className="link-light text-decoration-none small text-break"
                >
                  <i className="bi bi-envelope me-2"></i>
                  villadelglobospa@gmail.com
                </a>
              </li>

              <li className="small">
                <i className="bi bi-geo-alt me-2"></i>
                Chile
              </li>

            </ul>

            <a
              href="https://wa.me/56979099900"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-rosa rounded-3 w-100 mt-2"
            >
              <i className="bi bi-whatsapp me-2"></i>
              Escríbenos
            </a>

          </div>

        </div>

        {/* INFORMACIÓN INFERIOR */}
        <hr className="border-light opacity-25 my-4" />

        <div className="row align-items-center g-3 pb-2">

          <div className="col-md-7 text-center text-md-start">

            <p className="small text-white-50 mb-0">
              &copy; {anio} Villa del Globo.
              Todos los derechos reservados.
            </p>

          </div>

          <div className="col-md-5 text-center text-md-end">

            <span className="small">

              <i className="bi bi-heart-fill me-2"></i>

              Creando momentos especiales

            </span>

          </div>

        </div>

      </div>

    </footer>
  )
}

export default Footer