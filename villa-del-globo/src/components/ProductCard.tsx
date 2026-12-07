/*
 * ProductCard.tsx — TARJETA DE UN PRODUCTO (PORTADA Y CARRUSEL)
 *
 * Dibuja un producto: imagen, nombre, precio, descuento, disponibilidad
 * y el botón para agregarlo al carrito.
 * Recibe el producto por "props" (datos que le pasa el componente padre).
 */
import type { Producto } from '../models/Producto'
import { formatearPrecio } from '../utils/formato'
import { useCarrito } from '../hooks/useCarrito'

interface ProductCardProps {
  producto: Producto
}

function ProductCard({ producto }: ProductCardProps) {
  const {
    nombre,
    precio,
    precioAnterior,
    imagen,
    disponible,
    stock
  } = producto

  // La función agregar() del carrito (está en CarritoProvider).
  const { agregar } = useCarrito()

  // Si el producto tiene precio anterior, calculo el % de descuento para la etiqueta.
  const descuento = precioAnterior
    ? Math.round(((precioAnterior - precio) / precioAnterior) * 100)
    : 0

  // "Quedan pocas unidades": hay stock pero son 5 o menos.
  const stockBajo = stock !== undefined && stock > 0 && stock <= 5

  return (
    <article className="card h-100 card-producto producto-card shadow-sm">

      {/* DESCUENTO */}
      {descuento > 0 && (
        <span className="badge bg-danger position-absolute m-2">
          Ahorras {descuento}%
        </span>
      )}

      {/* IMAGEN */}
      <div className="producto-imagen">
        <img
          src={imagen}
          className="card-img-top"
          alt={nombre}
          loading="lazy"
        />
      </div>

      <div className="card-body d-flex flex-column">

        {/* NOMBRE */}
        <h6 className="card-title fw-bold mb-3">
          {nombre}
        </h6>

        <div className="mt-auto">

          {/* PRECIO */}
          <p className="mb-3">
            {descuento > 0 && precioAnterior && (
              <span className="text-decoration-line-through text-muted me-2">
                {formatearPrecio(precioAnterior)}
              </span>
            )}

            <span className="text-rosa fw-bold fs-4">
              {formatearPrecio(precio)}
            </span>
          </p>

          {/* DISPONIBILIDAD */}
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

          {/* STOCK REAL */}
          {stock !== undefined && (
            <p className="text-muted small mb-3">
              <i className="bi bi-box-seam me-2"></i>
              Stock disponible: <strong>{stock}</strong>
            </p>
          )}

          {/* BOTÓN CARRITO */}
          <button
            type="button"
            className={`btn ${disponible ? 'btn-rosa' : 'btn-secondary'} w-100 rounded-3 py-2`}
            disabled={!disponible}
            onClick={() => agregar(producto)}
          >
            <i className="bi bi-bag-plus me-2"></i>
            {disponible ? 'Añadir al carrito' : 'Agotado'}
          </button>

        </div>
      </div>
    </article>
  )
}

export default ProductCard