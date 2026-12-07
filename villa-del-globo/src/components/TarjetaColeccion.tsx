/*
 * TarjetaColeccion.tsx — TARJETA DE PRODUCTO EN LA PÁGINA COLECCIÓN
 *
 * Parecida a ProductCard, pero con el botón de favoritos (corazón).
 * Usa dos hooks:
 *   - useCarrito   -> agregar el producto al carrito.
 *   - useFavoritos -> saber si el producto es favorito y marcarlo/desmarcarlo.
 */
import type { Producto } from '../models/Producto'
import { useCarrito } from '../hooks/useCarrito'
import { useFavoritos } from '../hooks/useFavoritos'
import { formatearPrecio } from '../utils/formato'

interface TarjetaColeccionProps {
  producto: Producto
}

function TarjetaColeccion({ producto }: TarjetaColeccionProps) {

  const {
    id,
    nombre,
    descripcion,
    precio,
    imagen,
    tematica,
    categoria,
    disponible,
    stock
  } = producto

  // Función para meter el producto al carrito.
  const { agregar } = useCarrito()
  const { esFavorito, alternar } = useFavoritos()

  // true si este producto está en la lista de favoritos (corazón relleno).
  const favorito = esFavorito(id)

  // Aviso de "quedan pocas" cuando hay entre 1 y 5 unidades.
  const stockBajo =
    stock !== undefined && stock > 0 && stock <= 5

  return (
    <article className="card producto-card h-100 border shadow-sm">

      {/* Imagen del producto */}
      <div className="producto-imagen">

        <img
          src={imagen}
          className="card-img-top"
          alt={nombre}
          loading="lazy"
        />

        <span className="badge bg-rosa producto-badge">
          {tematica}
        </span>

        {/* Favoritos */}
        <button
          type="button"
          className={`btn btn-light rounded-circle btn-favorito shadow-sm ${
            favorito ? 'activo' : ''
          }`}
          aria-label={
            favorito
              ? `Quitar ${nombre} de favoritos`
              : `Agregar ${nombre} a favoritos`
          }
          title={
            favorito
              ? 'Quitar de favoritos'
              : 'Agregar a favoritos'
          }
          aria-pressed={favorito}
          onClick={() => alternar(id)}
        >
          <i
            className={
              favorito
                ? 'bi bi-heart-fill'
                : 'bi bi-heart'
            }
          ></i>
        </button>

      </div>

      {/* Información del producto */}
      <div className="card-body d-flex flex-column p-4">

        <small className="text-rosa fw-semibold mb-2">
          {categoria}
        </small>

        <h5 className="card-title fw-bold">
          {nombre}
        </h5>

        <p className="text-muted small">
          {descripcion}
        </p>

        <div className="mt-auto">

          {/* Disponibilidad */}
          {!disponible ? (
            <p className="text-danger small fw-semibold mb-2">
              <i className="bi bi-x-circle-fill me-2"></i>
              Producto agotado
            </p>

          ) : stockBajo ? (
            <p className="text-warning small fw-semibold mb-2">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              ¡Solo quedan {stock} unidades!
            </p>

          ) : (
            <p className="text-success small fw-semibold mb-2">
              <i className="bi bi-check-circle-fill me-2"></i>
              En existencia
            </p>
          )}

          {/* Stock */}
          {stock !== undefined && (
            <p className="small text-muted mb-3">
              <i className="bi bi-box-seam me-2"></i>
              Stock disponible: <strong>{stock}</strong>
            </p>
          )}

          {/* Precio */}
          <p className="fs-4 fw-bold text-rosa mb-3">
            {formatearPrecio(precio)}
          </p>

          {/* Carrito */}
          <button
            type="button"
            className="btn btn-rosa w-100 rounded-3 py-2"
            disabled={!disponible}
            onClick={() => agregar(producto)}
          >
            <i className="bi bi-bag-plus me-2"></i>

            {disponible
              ? 'Añadir al carrito'
              : 'Sin stock'}
          </button>

        </div>
      </div>
    </article>
  )
}

export default TarjetaColeccion