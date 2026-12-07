/*
 * FiltrosColeccion.tsx — PANEL DE FILTROS DE LA COLECCIÓN
 *
 * Es la columna de la izquierda en /coleccion: categorías, disponibilidad
 * (disponible / agotado) y rango de precios.
 * Este componente NO filtra los productos: solo cambia el objeto "filtros"
 * y se lo avisa a Coleccion con onCambiar(). Coleccion es la que filtra.
 * Este patrón se llama "levantar el estado": el estado vive en el padre
 * y el hijo solo lo modifica a través de funciones que recibe por props.
 */
import type { Disponibilidad, Filtros } from '../models/Filtros'
import type { Categoria, Producto } from '../models/Producto'
import { alternar } from '../utils/filtros'
import { formatearPrecio } from '../utils/formato'

// Categorías que aparecen como casillas (checkbox).
const categorias: Categoria[] = [
  'Set Decoración',
  'Globos',
  'Manteles',
  'Vasos y Vajilla',
  'Piñatas',
  'Accesorios',
]

// Props que manda Coleccion: los productos (para contar), los filtros actuales,
// el precio máximo y las funciones para avisar cambios.
interface FiltrosColeccionProps {
  productos: Producto[]
  filtros: Filtros
  precioTope: number
  onCambiar: (filtros: Filtros) => void
  onLimpiar: () => void
}

function FiltrosColeccion({
  productos,
  filtros,
  precioTope,
  onCambiar,
  onLimpiar
}: FiltrosColeccionProps) {

  // CONTADORES
  const contarCategoria = (categoria: Categoria) =>
    productos.filter((p) => p.categoria === categoria).length

  const disponibles = productos.filter((p) =>
    p.stock !== undefined ? p.stock > 0 : p.disponible
  ).length

  const agotados = productos.length - disponibles

  // CAMBIAR CATEGORÍA
  const cambiarCategoria = (categoria: Categoria) => {
    onCambiar({
      ...filtros,
      categorias: alternar(filtros.categorias, categoria)
    })
  }

  // CAMBIAR DISPONIBILIDAD
  const cambiarDisponibilidad = (valor: Disponibilidad) => {
    onCambiar({
      ...filtros,
      disponibilidad: alternar(filtros.disponibilidad, valor)
    })
  }

  // VALIDAR PRECIO MÍNIMO
  const cambiarPrecioMinimo = (valor: number) => {
    if (!Number.isFinite(valor)) return

    const precio = Math.max(
      0,
      Math.min(Math.round(valor), filtros.precioMaximo)
    )

    onCambiar({
      ...filtros,
      precioMinimo: precio
    })
  }

  // VALIDAR PRECIO MÁXIMO
  const cambiarPrecioMaximo = (valor: number) => {
    if (!Number.isFinite(valor)) return

    const precio = Math.min(
      precioTope,
      Math.max(Math.round(valor), filtros.precioMinimo)
    )

    onCambiar({
      ...filtros,
      precioMaximo: precio
    })
  }

  // CONTAR FILTROS ACTIVOS
  const filtrosActivos =
    filtros.categorias.length +
    filtros.disponibilidad.length +
    (filtros.precioMinimo > 0 ? 1 : 0) +
    (filtros.precioMaximo < precioTope ? 1 : 0)

  return (
    <aside className="col-lg-3">

      <div className="panel-filtros border rounded-3 bg-white p-3">

        {/* ENCABEZADO */}
        <div className="d-flex justify-content-between align-items-center mb-4">

          <h5 className="fw-bold mb-0">
            <i className="bi bi-sliders me-2"></i>
            Filtros

            {filtrosActivos > 0 && (
              <span className="badge bg-rosa ms-2">
                {filtrosActivos}
              </span>
            )}
          </h5>

          <button
            type="button"
            className="btn btn-link btn-sm text-rosa text-decoration-none p-0"
            onClick={onLimpiar}
          >
            Limpiar
          </button>

        </div>

        {/* CATEGORÍAS */}
        <div className="filtro-grupo border-bottom pb-3 mb-3">

          <button
            type="button"
            className="filtro-titulo btn w-100 d-flex justify-content-between align-items-center px-0 fw-semibold"
            data-bs-toggle="collapse"
            data-bs-target="#filtroCategoria"
            aria-expanded="true"
            aria-controls="filtroCategoria"
          >
            Categorías
            <i className="bi bi-chevron-up flecha"></i>
          </button>

          <div className="collapse show pt-3" id="filtroCategoria">

            {categorias.map((categoria, indice) => {

              const cantidad = contarCategoria(categoria)

              return (
                <div className="form-check mb-3" key={categoria}>

                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`cat-${indice}`}
                    checked={filtros.categorias.includes(categoria)}
                    disabled={cantidad === 0}
                    onChange={() => cambiarCategoria(categoria)}
                  />

                  <label
                    className="form-check-label w-100 d-flex justify-content-between"
                    htmlFor={`cat-${indice}`}
                  >
                    <span>{categoria}</span>

                    <small className="text-muted">
                      {cantidad}
                    </small>
                  </label>

                </div>
              )
            })}

          </div>
        </div>

        {/* DISPONIBILIDAD */}
        <div className="filtro-grupo border-bottom pb-3 mb-3">

          <button
            type="button"
            className="filtro-titulo btn w-100 d-flex justify-content-between align-items-center px-0 fw-semibold"
            data-bs-toggle="collapse"
            data-bs-target="#filtroDisponibilidad"
            aria-expanded="true"
            aria-controls="filtroDisponibilidad"
          >
            Disponibilidad
            <i className="bi bi-chevron-up flecha"></i>
          </button>

          <div className="collapse show pt-3" id="filtroDisponibilidad">

            <div className="form-check mb-3">

              <input
                className="form-check-input"
                type="checkbox"
                id="disponible"
                checked={filtros.disponibilidad.includes('disponible')}
                disabled={disponibles === 0}
                onChange={() => cambiarDisponibilidad('disponible')}
              />

              <label
                className="form-check-label w-100 d-flex justify-content-between"
                htmlFor="disponible"
              >
                <span>En existencia</span>

                <small className="text-success">
                  {disponibles}
                </small>
              </label>

            </div>

            <div className="form-check">

              <input
                className="form-check-input"
                type="checkbox"
                id="agotado"
                checked={filtros.disponibilidad.includes('agotado')}
                disabled={agotados === 0}
                onChange={() => cambiarDisponibilidad('agotado')}
              />

              <label
                className="form-check-label w-100 d-flex justify-content-between"
                htmlFor="agotado"
              >
                <span>Agotado</span>

                <small className="text-danger">
                  {agotados}
                </small>
              </label>

            </div>

          </div>
        </div>

        {/* RANGO DE PRECIOS */}
        <div className="filtro-grupo mb-4">

          <button
            type="button"
            className="filtro-titulo btn w-100 d-flex justify-content-between align-items-center px-0 fw-semibold"
            data-bs-toggle="collapse"
            data-bs-target="#filtroPrecio"
            aria-expanded="true"
            aria-controls="filtroPrecio"
          >
            Rango de precios
            <i className="bi bi-chevron-up flecha"></i>
          </button>

          <div className="collapse show pt-3" id="filtroPrecio">

            <p className="small text-muted">
              Selecciona tu presupuesto.
            </p>

            <div className="row g-2 mb-3">

              {/* PRECIO MÍNIMO */}
              <div className="col-6">

                <label
                  htmlFor="precioMinimo"
                  className="form-label small text-muted"
                >
                  Mínimo
                </label>

                <div className="input-group input-group-sm">

                  <span className="input-group-text">$</span>

                  <input
                    type="number"
                    className="form-control"
                    id="precioMinimo"
                    min={0}
                    max={filtros.precioMaximo}
                    value={filtros.precioMinimo}
                    onChange={(evento) =>
                      cambiarPrecioMinimo(Number(evento.target.value))
                    }
                  />

                </div>
              </div>

              {/* PRECIO MÁXIMO */}
              <div className="col-6">

                <label
                  htmlFor="precioMaximo"
                  className="form-label small text-muted"
                >
                  Máximo
                </label>

                <div className="input-group input-group-sm">

                  <span className="input-group-text">$</span>

                  <input
                    type="number"
                    className="form-control"
                    id="precioMaximo"
                    min={filtros.precioMinimo}
                    max={precioTope}
                    value={filtros.precioMaximo}
                    onChange={(evento) =>
                      cambiarPrecioMaximo(Number(evento.target.value))
                    }
                  />

                </div>
              </div>

            </div>

            {/* CONTROL DESLIZANTE */}
            <input
              type="range"
              className="form-range"
              id="rangoPrecio"
              aria-label="Precio máximo"
              min={filtros.precioMinimo}
              max={precioTope}
              step={1}
              value={filtros.precioMaximo}
              disabled={precioTope === 0}
              onChange={(evento) =>
                cambiarPrecioMaximo(Number(evento.target.value))
              }
            />

            <div className="d-flex justify-content-between small fw-semibold">

              <span>
                {formatearPrecio(filtros.precioMinimo)}
              </span>

              <span className="text-rosa">
                {formatearPrecio(filtros.precioMaximo)}
              </span>

            </div>

          </div>
        </div>

        {/* LIMPIAR FILTROS */}
        <button
          type="button"
          className="btn btn-outline-secondary w-100"
          onClick={onLimpiar}
        >
          <i className="bi bi-arrow-counterclockwise me-2"></i>
          Limpiar filtros
        </button>

      </div>

    </aside>
  )
}

export default FiltrosColeccion