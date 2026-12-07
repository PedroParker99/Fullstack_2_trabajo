/*
 * Carrito.tsx — PÁGINA DEL CARRITO (/carrito)
 *
 * Muestra los productos agregados con su imagen, precio, cantidad y subtotal,
 * y un resumen con el total. Desde aquí se sigue al checkout.
 * Todo viene del CarritoContext a través de useCarrito.
 */
import { Link } from 'react-router'
import { useCarrito } from '../hooks/useCarrito'
import { formatearPrecio } from '../utils/formato'

function Carrito() {
  const { items, total, cantidadTotal, cambiarCantidad, quitar, vaciar } = useCarrito()

  // No dejo comprar si hay un producto agotado o si pidieron más unidades de las que hay.
  // .some() devuelve true si AL MENOS UN producto cumple la condición.
  const compraBloqueada = items.some(({ producto, cantidad }) =>
    !producto.disponible ||
    (producto.stock !== undefined && cantidad > producto.stock)
  )

  // CARRITO VACÍO
  if (items.length === 0) {
    return (
      <main className="container py-5 text-center">

        <i className="bi bi-bag fs-1 text-rosa"></i>

        <h1 className="h3 fw-bold mt-3">
          Tu carrito está vacío
        </h1>

        <p className="text-muted">
          Encuentra todo para tu próxima celebración.
        </p>

        <Link to="/coleccion" className="btn btn-rosa px-4">
          Explorar productos
        </Link>

      </main>
    )
  }

  return (
    <main className="container py-5">

      {/* ENCABEZADO */}
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/" className="text-rosa text-decoration-none">
              Inicio
            </Link>
          </li>
          <li className="breadcrumb-item active">
            Mi carrito
          </li>
        </ol>
      </nav>

      <h1 className="h2 fw-bold mb-2">
        Mi carrito
      </h1>

      <p className="text-muted mb-4">
        Tienes {cantidadTotal} unidades en tu carrito.
      </p>

      <div className="row g-4">

        {/* PRODUCTOS */}
        <section className="col-lg-8">

          <div className="card border rounded-3 shadow-sm">

            <div className="card-body p-4">

              {items.map(({ producto, cantidad }) => {

                const stock = producto.stock

                const limiteAlcanzado =
                  stock !== undefined && cantidad >= stock

                const sinStock =
                  !producto.disponible || stock === 0

                return (
                  <div
                    key={producto.id}
                    className="row align-items-center g-3 border-bottom pb-4 mb-4"
                  >

                    {/* IMAGEN */}
                    <div className="col-4 col-md-2">
                      <img
                        src={producto.imagen}
                        alt={producto.nombre}
                        className="img-fluid rounded border"
                      />
                    </div>

                    {/* INFORMACIÓN */}
                    <div className="col-8 col-md-5">

                      <small className="text-rosa fw-semibold">
                        {producto.categoria}
                      </small>

                      <h6 className="fw-bold mt-1">
                        {producto.nombre}
                      </h6>

                      <p className="fw-bold text-rosa mb-2">
                        {formatearPrecio(producto.precio)}
                      </p>

                      {stock !== undefined && (
                        <small className={sinStock ? 'text-danger' : 'text-success'}>
                          <i className="bi bi-box-seam me-1"></i>
                          Stock disponible: {stock}
                        </small>
                      )}

                      {sinStock && (
                        <p className="text-danger small mb-0">
                          Producto agotado
                        </p>
                      )}

                    </div>

                    {/* CANTIDAD */}
                    <div className="col-6 col-md-3">

                      <div className="d-flex align-items-center gap-2">

                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm"
                          aria-label="Disminuir cantidad"
                          disabled={cantidad <= 1}
                          onClick={() =>
                            cambiarCantidad(producto.id, cantidad - 1)
                          }
                        >
                          −
                        </button>

                        <span className="fw-bold">
                          {cantidad}
                        </span>

                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm"
                          aria-label="Aumentar cantidad"
                          disabled={limiteAlcanzado || sinStock}
                          onClick={() =>
                            cambiarCantidad(producto.id, cantidad + 1)
                          }
                        >
                          +
                        </button>

                      </div>

                      {limiteAlcanzado && !sinStock && (
                        <small className="text-warning d-block mt-2">
                          Stock máximo alcanzado
                        </small>
                      )}

                    </div>

                    {/* SUBTOTAL Y ELIMINAR */}
                    <div className="col-6 col-md-2 text-end">

                      <p className="fw-bold mb-2">
                        {formatearPrecio(producto.precio * cantidad)}
                      </p>

                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        aria-label={`Quitar ${producto.nombre}`}
                        onClick={() => quitar(producto.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>

                    </div>

                  </div>
                )
              })}

              {/* ACCIONES */}
              <div className="d-flex flex-wrap justify-content-between gap-2">

                <Link
                  to="/coleccion"
                  className="btn btn-outline-secondary"
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Seguir comprando
                </Link>

                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={vaciar}
                >
                  <i className="bi bi-trash me-2"></i>
                  Vaciar carrito
                </button>

              </div>

            </div>
          </div>

        </section>

        {/* RESUMEN DE COMPRA */}
        <aside className="col-lg-4">

          <div className="card border rounded-3 shadow-sm">

            <div className="card-body p-4">

              <h4 className="fw-bold mb-4">
                Resumen de compra
              </h4>

              <div className="d-flex justify-content-between mb-3">
                <span>Productos</span>
                <strong>{cantidadTotal}</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span>Subtotal</span>
                <strong>{formatearPrecio(total)}</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span>Despacho</span>
                <small className="text-muted">
                  Calculado al pagar
                </small>
              </div>

              <hr />

              <div className="d-flex justify-content-between align-items-center mb-4">

                <span className="fw-bold">
                  Subtotal estimado
                </span>

                <strong className="fs-4 text-rosa">
                  {formatearPrecio(total)}
                </strong>

              </div>

              {compraBloqueada ? (
                <>
                  <div className="alert alert-warning small">
                    Revisa las existencias de los productos antes de continuar.
                  </div>

                  <button className="btn btn-secondary w-100" disabled>
                    Finalizar compra
                  </button>
                </>
              ) : (
                <Link
                  to="/checkout"
                  className="btn btn-rosa w-100 py-3 fw-semibold"
                >
                  <i className="bi bi-credit-card me-2"></i>
                  Finalizar compra
                </Link>
              )}

            </div>
          </div>

        </aside>

      </div>
    </main>
  )
}

export default Carrito