/*
 * Home.tsx — PÁGINA DE INICIO (PORTADA)
 *
 * Arma la portada con varias secciones: banner, beneficios, temáticas,
 * productos destacados, carrusel, temáticas destacadas y "sobre nosotros".
 * Las categorías y temáticas vienen de datos fijos (services), pero los
 * productos vienen de ms_producto con el hook useProductos.
 */
import { Link } from 'react-router'
import CarruselProductos from '../components/CarruselProductos'
import CategoriaCard from '../components/CategoriaCard'
import ProductList from '../components/ProductList'
import SeccionTematica from '../components/SeccionTematica'
import { obtenerCategorias } from '../services/categoriaService'
import { useProductos } from '../hooks/useProductos'
import { obtenerTematicasDestacadas } from '../services/tematicaService'

function Home() {
  const categorias = obtenerCategorias()
  const tematicas = obtenerTematicasDestacadas()

  const { productos, cargando, error } = useProductos()

  // Seleccionar productos disponibles
  // Solo muestro en la portada los productos que se pueden comprar (con stock).
  const disponibles = productos.filter(
    (producto) =>
      producto.disponible &&
      (producto.stock === undefined || producto.stock > 0)
  )

  // Los primeros 4 van como "destacados" y del 5 al 16 van al carrusel.
  const destacados = disponibles.slice(0, 4)
  const productosCarrusel = disponibles.slice(4, 16)

  return (
    <main className="vdg-home">

      {/* Banner principal */}
      <section className="vdg-hero">
        <img
          src="/img/Banner_portada.png"
          alt="Villa del Globo - Cotillón infantil"
          className="vdg-hero-imagen"
        />
      </section>

      {/* Beneficios */}
      <section className="vdg-beneficios">
        <div className="container">
          <div className="row g-4">

            <div className="col-12 col-md-4">
              <div className="vdg-beneficio">
                <i className="bi bi-truck"></i>
                <div>
                  <h6>Entrega a domicilio</h6>
                  <p>Registra tu dirección al comprar</p>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="vdg-beneficio">
                <i className="bi bi-gift"></i>
                <div>
                  <h6>Variedad de temáticas</h6>
                  <p>Encuentra tus personajes favoritos</p>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="vdg-beneficio">
                <i className="bi bi-box-seam"></i>
                <div>
                  <h6>Stock actualizado</h6>
                  <p>Consulta las unidades disponibles</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Temáticas */}
      <section className="container vdg-seccion">

        <div className="vdg-titulo-seccion">
          <span className="vdg-etiqueta">
            CELEBRA CON NOSOTROS
          </span>

          <h1>Encuentra tu temática favorita</h1>

          <p>
            Todo lo que necesitas para crear un cumpleaños inolvidable.
          </p>
        </div>

        <div className="row g-4">
          {categorias.map((categoria) => (
            <div
              className="col-6 col-md-4 col-lg-3"
              key={categoria.id}
            >
              <CategoriaCard categoria={categoria} />
            </div>
          ))}
        </div>

        <div className="text-center mt-5">
          <Link
            to="/coleccion"
            className="vdg-btn-principal"
          >
            Explorar nuestro catálogo
            <i className="bi bi-arrow-right ms-2"></i>
          </Link>
        </div>

      </section>

      {/* Estado de carga */}
      {cargando && (
        <div className="container text-center py-5">
          <div
            className="spinner-border text-rosa"
            role="status"
          />
          <p className="text-muted mt-3">
            Cargando productos...
          </p>
        </div>
      )}

      {/* Error de conexión */}
      {error && (
        <div className="container my-4">
          <div className="alert alert-warning" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}

            <button
              type="button"
              className="btn btn-outline-secondary d-block mt-3"
              onClick={() => window.location.reload()}
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Productos destacados */}
      {!cargando && !error && destacados.length > 0 && (
        <section className="vdg-fondo-rosa">

          <div className="container vdg-seccion">

            <div className="vdg-titulo-seccion">
              <span className="vdg-etiqueta">
                IDEAS PARA TU CELEBRACIÓN
              </span>
            </div>

            <ProductList
              titulo="Productos destacados"
              productos={destacados}
            />

            <div className="text-center mt-4">
              <Link
                to="/coleccion"
                className="vdg-btn-secundario"
              >
                Ver todos los productos
                <i className="bi bi-arrow-right ms-2"></i>
              </Link>
            </div>

          </div>

        </section>
      )}

      {/* Carrusel de productos */}
      {!cargando && !error && productosCarrusel.length > 0 && (
        <section className="container vdg-seccion">

          <div className="vdg-titulo-seccion">

            <span className="vdg-etiqueta">
              INSPÍRATE PARA TU PRÓXIMA FIESTA
            </span>

            <h2>Descubre más productos</h2>

            <p>
              Encuentra artículos para cumpleaños y celebraciones.
            </p>

          </div>

          <CarruselProductos
            id="carruselProductos"
            productos={productosCarrusel}
          />

        </section>
      )}

      {/* Catálogo sin existencias */}
      {!cargando && !error && disponibles.length === 0 && (
        <section className="container text-center py-5">

          <i className="bi bi-box-seam fs-1 text-muted"></i>

          <h4 className="fw-bold mt-3">
            Pronto tendremos más productos
          </h4>

          <p className="text-muted">
            Actualmente no tenemos productos en existencia.
          </p>

          <Link to="/coleccion" className="btn btn-rosa">
            Explorar catálogo
          </Link>

        </section>
      )}

      {/* Temáticas destacadas */}
      {tematicas.map((tematica) => (
        <SeccionTematica
          key={tematica.id}
          tematica={tematica}
        />
      ))}

      {/* Llamado a la acción */}
      <section className="vdg-cta">

        <div className="container text-center">

          <i className="bi bi-balloon-heart"></i>

          <h2>
            ¡Hagamos de tu fiesta un momento inolvidable!
          </h2>

          <p>
            Encuentra globos, manteles, coronas, piñatas
            y sets de decoración para tus celebraciones.
          </p>

          <Link to="/packs" className="vdg-btn-blanco">
            Descubre nuestros packs
            <i className="bi bi-arrow-right ms-2"></i>
          </Link>

        </div>

      </section>

      {/* Sobre nosotros */}
      <section className="container vdg-seccion text-center">

        <div className="vdg-titulo-seccion">

          <span className="vdg-etiqueta">
            SOBRE NOSOTROS
          </span>

          <h2>Somos Villa del Globo</h2>

        </div>

        <p className="vdg-descripcion">
          Villa del Globo es tu tienda online de artículos
          de fiesta y decoración temática para cumpleaños
          infantiles en Chile. Encuentra sets completos,
          globos metalizados, manteles, piñatas, coronas
          y mucho más con tus personajes favoritos.
          Queremos acompañarte en cada celebración y
          ayudarte a crear momentos especiales.
        </p>

      </section>

    </main>
  )
}

export default Home