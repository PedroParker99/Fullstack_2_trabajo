/*
 * CarritoOffcanvas.tsx — EL CARRITO QUE SE ABRE AL COSTADO
 *
 * Es un "offcanvas" de Bootstrap: un panel que sale desde la derecha
 * cuando aprietas el ícono del carrito en el Navbar.
 * Muestra los productos, permite cambiar cantidades o quitarlos,
 * y tiene botones para ir al carrito completo o directo al checkout.
 * Todo lo saca del contexto del carrito (useCarrito), así que lo que cambies
 * aquí también se ve en la página /carrito al mismo tiempo.
 */
import { useNavigate } from 'react-router'
import { useCarrito } from '../hooks/useCarrito'
import { formatearPrecio } from '../utils/formato'

// Saco del carrito solo lo que necesito: los items, el total y las funciones para modificarlo.
function CarritoOffcanvas() {
    const { items, total, cambiarCantidad, quitar } = useCarrito()
    const navigate = useNavigate()

    return (
        <div
            className="offcanvas offcanvas-end"
            tabIndex={-1}
            id="offcanvasCarrito"
            aria-labelledby="tituloCarrito"
        >
            {/* ENCABEZADO */}
            <div className="offcanvas-header border-bottom">
                <h5 className="offcanvas-title fw-bold" id="tituloCarrito">
                    <i className="bi bi-bag text-rosa me-2"></i>
                    Mi carrito
                </h5>

                <button
                    type="button"
                    className="btn-close"
                    data-bs-dismiss="offcanvas"
                    aria-label="Cerrar"
                />
            </div>

            <div className="offcanvas-body d-flex flex-column">

                {/* CARRITO VACÍO */}
                {items.length === 0 ? (
                    <div className="text-center py-5">
                        <i className="bi bi-bag fs-1 text-muted"></i>

                        <h5 className="fw-bold mt-3">
                            Tu carrito está vacío
                        </h5>

                        <p className="text-muted small">
                            Encuentra todo para tu próxima celebración.
                        </p>

                        <button
                            type="button"
                            className="btn btn-rosa"
                            data-bs-dismiss="offcanvas"
                            onClick={() => navigate('/coleccion')}
                        >
                            Explorar productos
                        </button>
                    </div>
                ) : (
                    <ul className="list-unstyled mb-0">

                        {items.map(({ producto, cantidad }) => {

                            const stock = producto.stock

                            const limiteAlcanzado =
                                stock !== undefined && cantidad >= stock

                            const sinStock =
                                !producto.disponible || stock === 0

                            return (
                                <li
                                    key={producto.id}
                                    className="d-flex align-items-start gap-3 border-bottom pb-3 mb-3"
                                >
                                    {/* IMAGEN */}
                                    <img
                                        src={producto.imagen}
                                        alt={producto.nombre}
                                        width={80}
                                        height={80}
                                        className="rounded border object-fit-cover"
                                    />

                                    {/* INFORMACIÓN */}
                                    <div className="flex-grow-1">

                                        <p className="mb-1 small fw-bold">
                                            {producto.nombre}
                                        </p>

                                        <p className="mb-2 fw-semibold text-rosa">
                                            {formatearPrecio(producto.precio)}
                                        </p>

                                        {/* STOCK */}
                                        {stock !== undefined && (
                                            <p className={`small mb-2 ${sinStock ? 'text-danger' : 'text-success'}`}>
                                                <i className="bi bi-box-seam me-1"></i>
                                                Stock disponible: {stock}
                                            </p>
                                        )}

                                        {/* CANTIDADES */}
                                        <div className="d-flex align-items-center gap-3">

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

                                        {/* AVISO DE STOCK */}
                                        {sinStock ? (
                                            <p className="text-danger small mt-2 mb-0">
                                                Producto agotado.
                                            </p>
                                        ) : limiteAlcanzado && (
                                            <p className="text-warning small mt-2 mb-0">
                                                <i className="bi bi-exclamation-triangle me-1"></i>
                                                Stock máximo alcanzado
                                            </p>
                                        )}

                                        {/* SUBTOTAL */}
                                        <p className="small mt-2 mb-0">
                                            Subtotal:{' '}
                                            <strong>
                                                {formatearPrecio(producto.precio * cantidad)}
                                            </strong>
                                        </p>
                                    </div>

                                    {/* ELIMINAR */}
                                    <button
                                        type="button"
                                        className="btn btn-outline-danger btn-sm"
                                        aria-label={`Quitar ${producto.nombre}`}
                                        onClick={() => quitar(producto.id)}
                                    >
                                        <i className="bi bi-trash"></i>
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                )}

                {/* TOTAL DEL CARRITO */}
                <div className="border-top pt-3 mt-auto">

                    <div className="d-flex justify-content-between mb-3">
                        <span className="fw-semibold">Total</span>

                        <strong className="fs-4 text-rosa">
                            {formatearPrecio(total)}
                        </strong>
                    </div>

                    <button
                        type="button"
                        className="btn btn-rosa w-100 py-2"
                        disabled={
                            items.length === 0 ||
                            items.some(({ producto, cantidad }) =>
                                !producto.disponible ||
                                (producto.stock !== undefined &&
                                    cantidad > producto.stock)
                            )
                        }
                        data-bs-dismiss="offcanvas"
                        onClick={() => navigate('/checkout')}
                    >
                        <i className="bi bi-credit-card me-2"></i>
                        Finalizar compra
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-secondary w-100 mt-2"
                        data-bs-dismiss="offcanvas"
                        onClick={() => navigate('/carrito')}
                    >
                        Ver carrito completo
                    </button>

                    <button
                        type="button"
                        className="btn btn-link text-rosa text-decoration-none w-100 mt-2"
                        data-bs-dismiss="offcanvas"
                    >
                        Seguir comprando
                    </button>
                </div>
            </div>
        </div>
    )
}

export default CarritoOffcanvas