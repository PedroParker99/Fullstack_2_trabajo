/*
 * SeccionProductos.tsx — SECCIÓN "PRODUCTOS" DEL PANEL ADMIN
 *
 * Es la sección más grande del admin. Hace varias cosas:
 *   - Muestra indicadores: total, disponibles, agotados y con stock bajo.
 *   - Tiene buscador, filtro por categoría y paginación (10, 20... por página).
 *   - Permite editar un producto "en la misma fila" (nombre, precio, stock, etc.).
 *   - Permite crear un producto nuevo con FormularioProducto.
 * Usa dos fuentes de ms_producto: los productos y los inventarios (donde está el stock).
 */
import { useState } from 'react'
import { useDatosApi } from '../../hooks/useDatosApi'
import type { ProductoApi } from '../../models/ProductoApi'
import {
  actualizarInventario,
  actualizarProductoApi,
  crearInventario,
  crearProductoApi,
  obtenerInventarios,
  obtenerProductosBackend,
} from '../../services/productoApiService'
import type { NuevoProducto } from '../../services/productoApiService'
import EncabezadoSeccion from './EncabezadoSeccion'
import FormularioProducto from './FormularioProducto'
import { obtenerMensajeError } from '../../utils/errores'
import { formatearPrecio } from '../../utils/formato'

// Lista de categorías para el filtro y para el formulario de edición.
const categorias = [
  'Set Decoración',
  'Globos',
  'Manteles',
  'Vasos y Vajilla',
  'Piñatas',
  'Accesorios'
]

// Copia temporal de los datos mientras el admin edita una fila.
// Si cancela, se descarta y el producto queda como estaba.
interface Edicion {
  nombre: string
  precio: number
  categoria: string
  stock: number
}

// Datos de ms_producto: productos (nombre, precio...) e inventarios (stock).
function SeccionProductos() {

  const productos = useDatosApi(obtenerProductosBackend, [])
  const inventarios = useDatosApi(obtenerInventarios, [])

  const [editandoId, setEditandoId] = useState<number | null>(null)
  const [edicion, setEdicion] = useState<Edicion | null>(null)
  const [guardando, setGuardando] = useState(false)

  const [mensaje, setMensaje] = useState<{
    tipo: 'success' | 'danger'
    texto: string
  } | null>(null)

  const [formularioAbierto, setFormularioAbierto] = useState(false)

  // Búsqueda, filtros y paginación
  const [busqueda, setBusqueda] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('')
  const [pagina, setPagina] = useState(1)
  const [porPagina, setPorPagina] = useState(10)

  // Temáticas para el selector del formulario.
  const tematicas = [
    ...new Set(
      productos.datos
        .map((p) => p.tematica)
        .filter((t): t is string => !!t)
    )
  ]

  // Stock por producto
  const stockDe = (productoId: number) =>
    inventarios.datos.find(
      (i) => i.productoId === productoId
    )?.cantidadDisponible ?? 0

  // Normalizar texto para las búsquedas
  const normalizar = (texto: string) =>
    texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()

  // Filtrar productos
  const productosFiltrados = productos.datos.filter((p) => {

    const texto = normalizar(
      `${p.id} ${p.nombre} ${p.categoria ?? ''} ${p.tematica ?? ''}`
    )

    const coincideBusqueda =
      texto.includes(normalizar(busqueda))

    const coincideCategoria =
      !categoriaFiltro || p.categoria === categoriaFiltro

    return coincideBusqueda && coincideCategoria
  })

  // Calcular páginas
  const cantidad = productosFiltrados.length

  const totalPaginas = Math.max(
    1,
    Math.ceil(cantidad / porPagina)
  )

  const paginaActual = Math.min(pagina, totalPaginas)

  const inicio = (paginaActual - 1) * porPagina

  const fin = Math.min(inicio + porPagina, cantidad)

  const productosPagina = productosFiltrados.slice(inicio, fin)

  // Números de página que se muestran (no todos, solo los cercanos a la actual).
  const paginasVisibles = [
    ...new Set([
      1,
      paginaActual - 2,
      paginaActual - 1,
      paginaActual,
      paginaActual + 1,
      paginaActual + 2,
      totalPaginas
    ])
  ]
    .filter((n) => n >= 1 && n <= totalPaginas)
    .sort((a, b) => a - b)

  // Indicadores de inventario
  const disponibles = productos.datos.filter(
    (p) => stockDe(p.id) > 0
  ).length

  const agotados = productos.datos.filter(
    (p) => stockDe(p.id) === 0
  ).length

  const stockBajo = productos.datos.filter((p) => {
    const stock = stockDe(p.id)
    return stock > 0 && stock <= 3
  }).length

  // Crear producto e inventario
  const crear = async (datos: NuevoProducto) => {

    setGuardando(true)
    setMensaje(null)

    try {

      const nuevo = await crearProductoApi(datos)

      await crearInventario(nuevo.id, datos.stock, 3)

      setMensaje({
        tipo: 'success',
        texto: `"${nuevo.nombre}" se agregó al catálogo.`
      })

      setFormularioAbierto(false)
      setBusqueda('')
      setCategoriaFiltro('')
      setPagina(1)

      productos.recargar()
      inventarios.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e)
      })

    } finally {

      setGuardando(false)

    }
  }

  // Iniciar edición
  const empezarEdicion = (p: ProductoApi) => {

    setEditandoId(p.id)

    setEdicion({
      nombre: p.nombre,
      precio: p.precio,
      categoria: p.categoria ?? '',
      stock: stockDe(p.id)
    })

    setMensaje(null)
  }

  const cancelarEdicion = () => {
    setEditandoId(null)
    setEdicion(null)
  }

  // Guardar cambios
  const guardar = async (p: ProductoApi) => {

    if (!edicion || guardando) return

    if (
      !edicion.nombre.trim() ||
      !edicion.categoria ||
      !Number.isFinite(edicion.precio) ||
      edicion.precio <= 0 ||
      !Number.isInteger(edicion.stock) ||
      edicion.stock < 0
    ) {
      setMensaje({
        tipo: 'danger',
        texto: 'Revisa el nombre, categoría, precio y stock.'
      })
      return
    }

    setGuardando(true)
    setMensaje(null)

    try {

      // Actualizar datos del producto
      await actualizarProductoApi({
        ...p,
        nombre: edicion.nombre.trim(),
        precio: edicion.precio,
        categoria: edicion.categoria
      })

      // Actualizar inventario
      const inventario = inventarios.datos.find(
        (i) => i.productoId === p.id
      )

      if (inventario) {

        if (inventario.cantidadDisponible !== edicion.stock) {
          await actualizarInventario({
            ...inventario,
            cantidadDisponible: edicion.stock
          })
        }

      } else {

        await crearInventario(p.id, edicion.stock, 3)

      }

      setMensaje({
        tipo: 'success',
        texto: `"${edicion.nombre}" se actualizó correctamente.`
      })

      cancelarEdicion()

      productos.recargar()
      inventarios.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e)
      })

    } finally {

      setGuardando(false)

    }
  }

  // Deja la búsqueda y el filtro como al principio y vuelve a la página 1.
  const limpiarFiltros = () => {
    setBusqueda('')
    setCategoriaFiltro('')
    setPagina(1)
  }

  const cargando = productos.cargando || inventarios.cargando
  const error = productos.error ?? inventarios.error
  // Mientras se guarda o se edita una fila, bloqueo los otros botones para evitar errores.
  const bloqueado = guardando || editandoId !== null

  return (
    <>

      <EncabezadoSeccion
        titulo="Productos"
        descripcion="Administra el catálogo, precios y existencias de la tienda."
        textoBoton="Nuevo producto"
        formularioAbierto={formularioAbierto}
        onAlternar={() => {
          if (!bloqueado) {
            setFormularioAbierto((abierto) => !abierto)
          }
        }}
      />

      {formularioAbierto && (
        <FormularioProducto
          tematicas={tematicas}
          guardando={guardando}
          onGuardar={crear}
        />
      )}

      {/* Mensajes */}
      {mensaje && (
        <div className={`alert alert-${mensaje.tipo}`} role="alert">
          {mensaje.texto}
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {cargando && (
        <div className="text-center py-5">
          <div className="spinner-border text-rosa" role="status" />
          <p className="text-muted mt-3">
            Cargando productos...
          </p>
        </div>
      )}

      {!cargando && !error && (
        <>

          {/* Indicadores */}
          <div className="row g-3 mb-4">

            <div className="col-6 col-xl-3">
              <div className="card border shadow-sm rounded-4 h-100">
                <div className="card-body">
                  <i className="bi bi-box-seam fs-3 text-primary"></i>
                  <p className="text-muted small mt-2 mb-1">
                    Total productos
                  </p>
                  <h3 className="fw-bold mb-0">
                    {productos.datos.length}
                  </h3>
                </div>
              </div>
            </div>

            <div className="col-6 col-xl-3">
              <div className="card border shadow-sm rounded-4 h-100">
                <div className="card-body">
                  <i className="bi bi-check-circle fs-3 text-success"></i>
                  <p className="text-muted small mt-2 mb-1">
                    Disponibles
                  </p>
                  <h3 className="fw-bold text-success mb-0">
                    {disponibles}
                  </h3>
                </div>
              </div>
            </div>

            <div className="col-6 col-xl-3">
              <div className="card border shadow-sm rounded-4 h-100">
                <div className="card-body">
                  <i className="bi bi-exclamation-triangle fs-3 text-warning"></i>
                  <p className="text-muted small mt-2 mb-1">
                    Stock bajo
                  </p>
                  <h3 className="fw-bold text-warning mb-0">
                    {stockBajo}
                  </h3>
                </div>
              </div>
            </div>

            <div className="col-6 col-xl-3">
              <div className="card border shadow-sm rounded-4 h-100">
                <div className="card-body">
                  <i className="bi bi-x-circle fs-3 text-danger"></i>
                  <p className="text-muted small mt-2 mb-1">
                    Agotados
                  </p>
                  <h3 className="fw-bold text-danger mb-0">
                    {agotados}
                  </h3>
                </div>
              </div>
            </div>

          </div>

          {/* Buscador y filtros */}
          <div className="card border rounded-4 shadow-sm mb-4">
            <div className="card-body p-3 p-lg-4">

              <div className="row g-3 align-items-end">

                <div className="col-12 col-lg-5">

                  <label className="form-label fw-semibold small">
                    Buscar producto
                  </label>

                  <div className="input-group">

                    <span className="input-group-text bg-white">
                      <i className="bi bi-search"></i>
                    </span>

                    <input
                      type="search"
                      className="form-control"
                      placeholder="Nombre, temática o ID..."
                      aria-label="Buscar producto"
                      disabled={bloqueado}
                      value={busqueda}
                      onChange={(e) => {
                        setBusqueda(e.target.value)
                        setPagina(1)
                      }}
                    />

                  </div>
                </div>

                <div className="col-6 col-lg-3">

                  <label className="form-label fw-semibold small">
                    Categoría
                  </label>

                  <select
                    className="form-select"
                    aria-label="Filtrar por categoría"
                    disabled={bloqueado}
                    value={categoriaFiltro}
                    onChange={(e) => {
                      setCategoriaFiltro(e.target.value)
                      setPagina(1)
                    }}
                  >
                    <option value="">Todas</option>

                    {categorias.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}

                  </select>

                </div>

                <div className="col-6 col-lg-2">

                  <label className="form-label fw-semibold small">
                    Mostrar
                  </label>

                  <select
                    className="form-select"
                    aria-label="Productos por página"
                    disabled={bloqueado}
                    value={porPagina}
                    onChange={(e) => {
                      setPorPagina(Number(e.target.value))
                      setPagina(1)
                    }}
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>

                </div>

                <div className="col-12 col-lg-2">

                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    disabled={bloqueado}
                    onClick={limpiarFiltros}
                  >
                    <i className="bi bi-arrow-counterclockwise me-1"></i>
                    Limpiar
                  </button>

                </div>

              </div>

            </div>
          </div>

          {/* Tabla de productos */}
          <div className="card border rounded-4 shadow-sm overflow-hidden">

            <div className="card-header bg-white p-3">

              <div className="d-flex justify-content-between align-items-center">

                <h6 className="fw-bold mb-0">
                  Listado de productos
                </h6>

                <span className="small text-muted">
                  {cantidad} resultados
                </span>

              </div>

            </div>

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">

                  <tr>
                    <th className="ps-3">Imagen</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Estado</th>
                    <th className="text-end pe-3">Acciones</th>
                  </tr>

                </thead>

                <tbody>

                  {productosPagina.map((p) => {

                    const stock = stockDe(p.id)
                    const enEdicion = editandoId === p.id && edicion

                    return (

                      <tr key={p.id}>

                        {/* Imagen */}
                        <td className="ps-3">

                          <img
                            src={p.imagenUrl || '/img/Villa_del_Globo_Mark.avif'}
                            alt={p.nombre}
                            width={55}
                            height={55}
                            loading="lazy"
                            className="rounded-3 object-fit-cover border"
                          />

                        </td>

                        {enEdicion ? (
                          <>

                            <td>

                              <input
                                className="form-control form-control-sm"
                                aria-label="Nombre del producto"
                                disabled={guardando}
                                value={edicion.nombre}
                                onChange={(e) =>
                                  setEdicion({
                                    ...edicion,
                                    nombre: e.target.value
                                  })
                                }
                              />

                            </td>

                            <td>

                              <select
                                className="form-select form-select-sm"
                                aria-label="Categoría del producto"
                                disabled={guardando}
                                value={edicion.categoria}
                                onChange={(e) =>
                                  setEdicion({
                                    ...edicion,
                                    categoria: e.target.value
                                  })
                                }
                              >

                                <option value="" disabled>
                                  Seleccionar
                                </option>

                                {[...new Set([
                                  ...categorias,
                                  edicion.categoria
                                ])]
                                  .filter(Boolean)
                                  .map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}

                              </select>

                            </td>

                            <td>

                              <input
                                type="number"
                                min={1}
                                className="form-control form-control-sm"
                                aria-label="Precio del producto"
                                style={{ width: '110px' }}
                                disabled={guardando}
                                value={edicion.precio}
                                onChange={(e) =>
                                  setEdicion({
                                    ...edicion,
                                    precio: Number(e.target.value)
                                  })
                                }
                              />

                            </td>

                            <td>

                              <input
                                type="number"
                                min={0}
                                step={1}
                                className="form-control form-control-sm"
                                aria-label="Stock del producto"
                                style={{ width: '80px' }}
                                disabled={guardando}
                                value={edicion.stock}
                                onChange={(e) =>
                                  setEdicion({
                                    ...edicion,
                                    stock: Number(e.target.value)
                                  })
                                }
                              />

                            </td>

                            <td>
                              <span className="badge bg-primary">
                                Editando
                              </span>
                            </td>

                            <td className="text-end text-nowrap pe-3">

                              <button
                                type="button"
                                className="btn btn-sm btn-rosa me-1"
                                title="Guardar cambios"
                                aria-label="Guardar cambios"
                                disabled={guardando}
                                onClick={() => guardar(p)}
                              >
                                <i className="bi bi-check-lg"></i>
                              </button>

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                title="Cancelar edición"
                                aria-label="Cancelar edición"
                                disabled={guardando}
                                onClick={cancelarEdicion}
                              >
                                <i className="bi bi-x-lg"></i>
                              </button>

                            </td>

                          </>

                        ) : (

                          <>

                            <td>
                              <span className="fw-semibold">
                                {p.nombre}
                              </span>

                              <small className="d-block text-muted">
                                ID: {p.id}
                              </small>
                            </td>

                            <td>
                              <small>{p.categoria}</small>
                            </td>

                            <td className="fw-semibold text-nowrap">
                              {formatearPrecio(p.precio)}
                            </td>

                            <td>
                              <span className="fw-semibold">
                                {stock}
                              </span>
                            </td>

                            <td>

                              <span
                                className={`badge rounded-pill ${
                                  stock === 0
                                    ? 'bg-danger'
                                    : stock <= 3
                                      ? 'bg-warning text-dark'
                                      : 'bg-success'
                                }`}
                              >

                                {stock === 0
                                  ? 'Agotado'
                                  : stock <= 3
                                    ? 'Stock bajo'
                                    : 'Disponible'}

                              </span>

                            </td>

                            <td className="text-end pe-3">

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                disabled={bloqueado || formularioAbierto}
                                onClick={() => empezarEdicion(p)}
                              >
                                <i className="bi bi-pencil me-1"></i>
                                Editar
                              </button>

                            </td>

                          </>

                        )}

                      </tr>

                    )
                  })}

                  {cantidad === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-5">

                        <i className="bi bi-search fs-2 text-muted"></i>

                        <h6 className="fw-bold mt-3">
                          No encontramos productos
                        </h6>

                        <p className="text-muted small">
                          Prueba cambiando los filtros.
                        </p>

                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm"
                          onClick={limpiarFiltros}
                        >
                          Limpiar filtros
                        </button>

                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            {/* Paginación */}
            <div className="card-footer bg-white p-3">

              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">

                <small className="text-muted">

                  Mostrando {cantidad === 0 ? 0 : inicio + 1}
                  {'–'}{fin} de {cantidad} productos

                </small>

                {totalPaginas > 1 && (

                  <nav aria-label="Paginación de productos">

                    <div className="d-flex flex-wrap align-items-center gap-1">

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        aria-label="Página anterior"
                        disabled={paginaActual === 1 || bloqueado}
                        onClick={() => setPagina(paginaActual - 1)}
                      >
                        <i className="bi bi-chevron-left"></i>
                      </button>

                      {paginasVisibles.map((numero, indice) => (

                        <div
                          key={numero}
                          className="d-flex align-items-center gap-1"
                        >

                          {indice > 0 &&
                            numero - paginasVisibles[indice - 1] > 1 && (
                              <span className="text-muted px-1">
                                ...
                              </span>
                            )}

                          <button
                            type="button"
                            className={`btn btn-sm ${
                              paginaActual === numero
                                ? 'btn-rosa'
                                : 'btn-outline-secondary'
                            }`}
                            aria-label={`Página ${numero}`}
                            aria-current={
                              paginaActual === numero
                                ? 'page'
                                : undefined
                            }
                            disabled={bloqueado}
                            onClick={() => setPagina(numero)}
                          >
                            {numero}
                          </button>

                        </div>

                      ))}

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        aria-label="Página siguiente"
                        disabled={
                          paginaActual === totalPaginas || bloqueado
                        }
                        onClick={() => setPagina(paginaActual + 1)}
                      >
                        <i className="bi bi-chevron-right"></i>
                      </button>

                    </div>

                  </nav>

                )}

              </div>

              {editandoId !== null && (
                <small className="text-muted d-block mt-2">
                  Guarda o cancela la edición para cambiar de página.
                </small>
              )}

            </div>

          </div>

        </>
      )}

    </>
  )
}

export default SeccionProductos