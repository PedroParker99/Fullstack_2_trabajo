/*
 * MisFavoritos.tsx — "MIS FAVORITOS" EN EL PERFIL
 *
 * Junta dos cosas: la lista de ids favoritos (useFavoritos, guardada en el navegador)
 * y el catálogo de productos (useProductos, desde ms_producto).
 * Con filter me quedo solo con los productos cuyo id está en favoritos.
 */
import { Link } from 'react-router'
import { useFavoritos } from '../../hooks/useFavoritos'
import { useProductos } from '../../hooks/useProductos'
import TarjetaColeccion from '../TarjetaColeccion'

function MisFavoritos() {

  // favoritos = lista de ids, por ejemplo [3, 7, 12].
  const { favoritos } = useFavoritos()
  const { productos, cargando, error } = useProductos()

  // Solo los productos que están marcados con el corazón.
  const productosFavoritos = productos.filter(
    (producto) => favoritos.includes(producto.id)
  )

  return (
    <section className="mis-favoritos">

      <h3 className="fw-bold mb-1">
        <i className="bi bi-heart-fill text-rosa me-2"></i>
        Mis favoritos
      </h3>

      <p className="text-muted mb-4">
        Guarda tus productos favoritos para encontrarlos fácilmente.
      </p>

      {/* Cargando */}
      {cargando && (
        <div className="text-center py-5">
          <div
            className="spinner-border text-rosa"
            role="status"
          />

          <p className="text-muted mt-3">
            Cargando tus favoritos...
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="alert alert-warning" role="alert">
          {error}

          <button
            type="button"
            className="btn btn-outline-secondary d-block mt-3"
            onClick={() => window.location.reload()}
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Sin favoritos */}
      {!cargando && !error &&
        productosFavoritos.length === 0 && (

        <div className="text-center py-5">

          <i className="bi bi-heart display-4 text-rosa"></i>

          <h4 className="fw-bold mt-3">
            Todavía no tienes favoritos disponibles
          </h4>

          <p className="text-muted">
            Presiona el corazón de los productos que más te gusten.
          </p>

          <Link to="/coleccion" className="btn btn-rosa mt-2">
            Explorar productos
          </Link>

        </div>
      )}

      {/* Productos favoritos */}
      {!cargando && !error &&
        productosFavoritos.length > 0 && (
        <>

          <p className="text-muted small">
            {productosFavoritos.length}{' '}
            {productosFavoritos.length === 1
              ? 'producto guardado'
              : 'productos guardados'}
          </p>

          <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-4">

            {productosFavoritos.map((producto) => (
              <div
                className="col producto-col"
                key={producto.id}
              >
                <TarjetaColeccion producto={producto} />
              </div>
            ))}

          </div>

        </>
      )}

    </section>
  )
}

export default MisFavoritos