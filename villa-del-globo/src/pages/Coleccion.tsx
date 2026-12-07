/*
 * Coleccion.tsx — PÁGINA DEL CATÁLOGO (COLECCIÓN, TEMÁTICAS, PACKS Y BÚSQUEDA)
 *
 * Una sola página sirve para varias direcciones:
 *   /coleccion              -> todos los productos
 *   /coleccion/:tematica    -> solo los de una temática (ej: /coleccion/bluey)
 *   /packs                  -> solo los packs
 *   /coleccion?buscar=globo -> resultado de la búsqueda
 * Tiene DOS componentes:
 *   - Coleccion: lee la URL, carga los productos y maneja "cargando" y "error".
 *   - CatalogoColeccion: filtra, ordena, pagina (12 por página) y dibuja todo.
 * Los filtros y el orden usan las funciones de utils/filtros.ts.
 */
import { useState, useRef } from 'react'
import { Link, useParams, useSearchParams, useLocation } from 'react-router'
import FiltrosColeccion from '../components/FiltrosColeccion'
import TarjetaColeccion from '../components/TarjetaColeccion'
import { useProductos } from '../hooks/useProductos'
import type { Filtros, OrdenProductos } from '../models/Filtros'
import type { Producto } from '../models/Producto'
import {
  buscarTematicaPorSlug,
  obtenerEncabezadoTematica
} from '../services/tematicaService'
import { filtrarProductos, ordenarProductos } from '../utils/filtros'
import { crearSlug } from '../utils/texto'
import NoEncontrada from './NoEncontrada'

// Cuántos productos se muestran por página (si el profe pide 9, se cambia aquí).
const PRODUCTOS_POR_PAGINA = 12

function Coleccion() {
  // useParams lee la parte variable de la URL: en /coleccion/bluey, tematica = "bluey".
  const { tematica } = useParams()
  const [parametros] = useSearchParams()
  const location = useLocation()

  // useSearchParams lee lo que va después del "?" en la URL.
  const buscar = parametros.get('buscar') ?? ''
  const esPacks = location.pathname === '/packs'

  const { productos, cargando, error } = useProductos()

  if (tematica && !buscarTematicaPorSlug(tematica)) {
    return <NoEncontrada />
  }

  if (cargando) {
    return (
      <main className="container py-5 text-center">
        <div className="spinner-border text-rosa" role="status" />
        <p className="text-muted mt-3">
          Cargando productos...
        </p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="container py-5">
        <div className="alert alert-warning" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>

        <button
          type="button"
          className="btn btn-rosa"
          onClick={() => window.location.reload()}
        >
          Reintentar
        </button>
      </main>
    )
  }

  return (
    <CatalogoColeccion
      key={`${tematica ?? 'todas'}-${buscar}-${esPacks}`}
      slugTematica={tematica}
      todosLosProductos={productos}
      busquedaInicial={buscar}
      esPacks={esPacks}
    />
  )
}

// Lo que Coleccion le pasa al catálogo ya listo para filtrar.
interface CatalogoColeccionProps {
  slugTematica?: string
  todosLosProductos: Producto[]
  busquedaInicial: string
  esPacks: boolean
}

function CatalogoColeccion({
  slugTematica,
  todosLosProductos,
  busquedaInicial,
  esPacks
}: CatalogoColeccionProps) {

  // useRef guarda una referencia al inicio del catálogo para subir ahí al cambiar de página.
  const inicioCatalogo = useRef<HTMLElement>(null)

  const nombreTematica = slugTematica
    ? buscarTematicaPorSlug(slugTematica)
    : undefined

  const encabezado = nombreTematica
    ? obtenerEncabezadoTematica(nombreTematica)
    : undefined

  // Productos correspondientes a la sección
  const productos = todosLosProductos.filter((producto) => {
    if (esPacks) {
      return producto.categoria === 'Set Decoración'
    }

    if (slugTematica) {
      return crearSlug(producto.tematica).startsWith(slugTematica)
    }

    return true
  })

  const precioTope = Math.max(
    0,
    ...productos.map((producto) => producto.precio)
  )

  const filtrosIniciales: Filtros = {
    categorias: [],
    disponibilidad: [],
    precioMinimo: 0,
    precioMaximo: precioTope,
  }

  // Estados
  const [busqueda, setBusqueda] = useState(busquedaInicial)
  const [filtros, setFiltros] = useState<Filtros>(filtrosIniciales)
  const [orden, setOrden] = useState<OrdenProductos>('caracteristicas')
  const [pagina, setPagina] = useState(1)

  // Filtrar y ordenar antes de paginar
  const productosFiltrados = ordenarProductos(
    filtrarProductos(productos, busqueda, filtros),
    orden
  )

  const cantidad = productosFiltrados.length

  // Contadores dinámicos de los filtros
  const productosBusqueda = filtrarProductos(
    productos,
    busqueda,
    filtrosIniciales
  )

  // Paginación
  const totalPaginas = Math.max(
    1,
    Math.ceil(cantidad / PRODUCTOS_POR_PAGINA)
  )

  const paginaActual = Math.min(pagina, totalPaginas)

  const indiceInicial =
    (paginaActual - 1) * PRODUCTOS_POR_PAGINA

  const indiceFinal = Math.min(
    indiceInicial + PRODUCTOS_POR_PAGINA,
    cantidad
  )

  const productosPagina = productosFiltrados.slice(
    indiceInicial,
    indiceFinal
  )

  // Mostrar números cercanos a la página actual
  const paginasVisibles = Array.from(
    new Set([
      1,
      paginaActual - 2,
      paginaActual - 1,
      paginaActual,
      paginaActual + 1,
      paginaActual + 2,
      totalPaginas
    ])
  )
    .filter((numero) => numero >= 1 && numero <= totalPaginas)
    .sort((a, b) => a - b)

  // Cambia de página y sube la pantalla al inicio del catálogo.
  const cambiarPagina = (numero: number) => {
    if (numero < 1 || numero > totalPaginas) return

    setPagina(numero)

    inicioCatalogo.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start'
    })
  }

  // Reiniciar página cuando cambian los criterios
  const cambiarBusqueda = (texto: string) => {
    setBusqueda(texto)
    setPagina(1)
  }

  const cambiarFiltros = (nuevosFiltros: Filtros) => {
    setFiltros(nuevosFiltros)
    setPagina(1)
  }

  const cambiarOrden = (nuevoOrden: OrdenProductos) => {
    setOrden(nuevoOrden)
    setPagina(1)
  }

  const limpiarFiltros = () => {
    setFiltros(filtrosIniciales)
    setBusqueda('')
    setOrden('caracteristicas')
    setPagina(1)
  }

  // El título cambia según la sección en la que estemos.
  const titulo = esPacks
    ? 'Packs de decoración'
    : nombreTematica ?? 'Nuestra tienda'

  return (
    <main className="container py-5 vdg-coleccion">

      {/* Navegación */}
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb mb-4">
          <li className="breadcrumb-item">
            <Link
              to="/"
              className="text-rosa text-decoration-none"
            >
              Inicio
            </Link>
          </li>

          <li
            className="breadcrumb-item active"
            aria-current="page"
          >
            {titulo}
          </li>
        </ol>
      </nav>

      {/* Encabezado */}
      <section className="coleccion-encabezado pb-4 mb-4 border-bottom">

        {esPacks ? (
          <div>
            <span className="text-rosa small fw-bold text-uppercase">
              Celebra con nosotros
            </span>

            <h1 className="fw-bold mt-2 mb-3">
              Packs de decoración
            </h1>

            <p className="text-muted mb-0">
              Encuentra sets de decoración para celebrar
              cumpleaños y ocasiones especiales.
            </p>
          </div>

        ) : nombreTematica && encabezado ? (
          <div>
            <span className="text-rosa small fw-bold text-uppercase">
              Temática destacada
            </span>

            <h1 className="fw-bold mt-2 mb-3">
              Decoración y cumpleaños {nombreTematica}
            </h1>

            <p className="text-muted mb-0">
              {encabezado.descripcion}
            </p>
          </div>

        ) : (
          <div>
            <span className="text-rosa small fw-bold text-uppercase">
              Catálogo general
            </span>

            <h1 className="fw-bold mt-2 mb-3">
              Nuestra tienda
            </h1>

            <p className="text-muted mb-0">
              Descubre todos nuestros productos de cotillón,
              decoración, globos y accesorios para fiestas.
            </p>
          </div>
        )}

      </section>

      {/* Buscador y ordenamiento */}
      <section
        ref={inicioCatalogo}
        className="coleccion-herramientas border-bottom pb-4 mb-4"
      >

        <div className="row g-3 align-items-center">

          <div className="col-md-3">
            <p className="text-muted mb-0">
              <strong className="text-dark">
                {cantidad}
              </strong>
              {' '}
              {cantidad === 1
                ? 'producto encontrado'
                : 'productos encontrados'}
            </p>
          </div>

          <div className="col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-search"></i>
              </span>

              <input
                type="search"
                className="form-control"
                placeholder="Buscar productos..."
                aria-label="Buscar productos"
                value={busqueda}
                onChange={(evento) =>
                  cambiarBusqueda(evento.target.value)
                }
              />
            </div>
          </div>

          <div className="col-md-4">
            <div className="input-group">

              <span className="input-group-text bg-white">
                <i className="bi bi-sort-down me-2"></i>
                Ordenar
              </span>

              <select
                className="form-select"
                aria-label="Ordenar productos"
                value={orden}
                onChange={(evento) =>
                  cambiarOrden(evento.target.value as OrdenProductos)
                }
              >
                <option value="caracteristicas">
                  Características
                </option>

                <option value="precio-asc">
                  Menor precio
                </option>

                <option value="precio-desc">
                  Mayor precio
                </option>

                <option value="nombre">
                  Nombre
                </option>
              </select>

            </div>
          </div>

        </div>

      </section>

      {/* Filtros y catálogo */}
      <div className="row g-4 align-items-start">

        <FiltrosColeccion
          productos={productosBusqueda}
          filtros={filtros}
          precioTope={precioTope}
          onCambiar={cambiarFiltros}
          onLimpiar={limpiarFiltros}
        />

        <section className="col-lg-9">

          {cantidad > 0 ? (
            <>

              {/* Productos de la página actual */}
              <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-4">

                {productosPagina.map((producto) => (
                  <div
                    className="col producto-col"
                    key={producto.id}
                  >
                    <TarjetaColeccion producto={producto} />
                  </div>
                ))}

              </div>

              {/* Paginación */}
              {totalPaginas > 1 && (
                <div className="border-top mt-5 pt-4">

                  <p className="text-muted text-center small mb-3">
                    Mostrando {indiceInicial + 1}–{indiceFinal}
                    {' '}de {cantidad} productos
                  </p>

                  <nav aria-label="Paginación de productos">

                    <div className="d-flex flex-wrap justify-content-center align-items-center gap-2">

                      {/* Página anterior */}
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        aria-label="Página anterior"
                        disabled={paginaActual === 1}
                        onClick={() =>
                          cambiarPagina(paginaActual - 1)
                        }
                      >
                        <i className="bi bi-chevron-left"></i>
                      </button>

                      {/* Números de página */}
                      {paginasVisibles.map((numero, indice) => (
                        <div
                          key={numero}
                          className="d-flex align-items-center gap-2"
                        >

                          {indice > 0 &&
                            numero - paginasVisibles[indice - 1] > 1 && (
                              <span className="text-muted">
                                ...
                              </span>
                            )}

                          <button
                            type="button"
                            className={`btn ${
                              paginaActual === numero
                                ? 'btn-rosa'
                                : 'btn-outline-rosa'
                            }`}
                            aria-label={`Página ${numero}`}
                            aria-current={
                              paginaActual === numero
                                ? 'page'
                                : undefined
                            }
                            onClick={() => cambiarPagina(numero)}
                          >
                            {numero}
                          </button>

                        </div>
                      ))}

                      {/* Página siguiente */}
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        aria-label="Página siguiente"
                        disabled={paginaActual === totalPaginas}
                        onClick={() =>
                          cambiarPagina(paginaActual + 1)
                        }
                      >
                        <i className="bi bi-chevron-right"></i>
                      </button>

                    </div>

                  </nav>

                  <p className="text-center text-muted small mt-3 mb-0">
                    Página {paginaActual} de {totalPaginas}
                  </p>

                </div>
              )}

            </>
          ) : (
            <div className="text-center py-5">

              <i className="bi bi-search fs-1 text-muted"></i>

              <h4 className="fw-bold mt-3">
                No encontramos productos
              </h4>

              <p className="text-muted">
                Prueba cambiando la búsqueda o los filtros.
              </p>

              <button
                type="button"
                className="btn btn-rosa"
                onClick={limpiarFiltros}
              >
                Limpiar búsqueda y filtros
              </button>

            </div>
          )}

        </section>

      </div>

    </main>
  )
}

export default Coleccion