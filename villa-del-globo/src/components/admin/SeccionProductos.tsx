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
  eliminarProductoApi,
  obtenerInventarios,
  obtenerProductosBackend,
} from '../../services/productoApiService'
import type { NuevoProducto } from '../../services/productoApiService'
import EncabezadoSeccion from './EncabezadoSeccion'
import FormularioProducto from './FormularioProducto'
import { obtenerMensajeError } from '../../utils/errores'
import { formatearPrecio } from '../../utils/formato'

const categorias = [
  'Set Decoración',
  'Globos',
  'Manteles',
  'Vasos y Vajilla',
  'Piñatas',
  'Accesorios',
]

interface Edicion {
  nombre: string
  precio: number
  categoria: string
  stock: number
}

function SeccionProductos({
  soloLectura = false,
}: {
  soloLectura?: boolean
}) {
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

  const [busqueda, setBusqueda] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('')
  const [pagina, setPagina] = useState(1)
  const [porPagina, setPorPagina] = useState(10)

  // Temáticas disponibles.
  const tematicas = [
    ...new Set(
      productos.datos
        .map((p) => p.tematica)
        .filter((t): t is string => !!t)
    ),
  ]

  // Stock de cada producto.
  const stockDe = (productoId: number) =>
    inventarios.datos.find(
      (i) => i.productoId === productoId
    )?.cantidadDisponible ?? 0

  // Normalizar texto para las búsquedas.
  const normalizar = (texto: string) =>
    texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()

  // Filtrar productos.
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

  // Paginación.
  const cantidad = productosFiltrados.length

  const totalPaginas = Math.max(
    1,
    Math.ceil(cantidad / porPagina)
  )

  const paginaActual = Math.min(pagina, totalPaginas)
  const inicio = (paginaActual - 1) * porPagina
  const fin = Math.min(inicio + porPagina, cantidad)

  const productosPagina =
    productosFiltrados.slice(inicio, fin)

  const paginasVisibles = [
    ...new Set([
      1,
      paginaActual - 2,
      paginaActual - 1,
      paginaActual,
      paginaActual + 1,
      paginaActual + 2,
      totalPaginas,
    ]),
  ]
    .filter((n) => n >= 1 && n <= totalPaginas)
    .sort((a, b) => a - b)

  // Indicadores de inventario.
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

  // CREAR PRODUCTO — SOLO ADMIN.
  const crear = async (datos: NuevoProducto) => {
    if (soloLectura || guardando) return

    setGuardando(true)
    setMensaje(null)

    try {
      const nuevo = await crearProductoApi(datos)

      await crearInventario(nuevo.id, datos.stock, 3)

      setMensaje({
        tipo: 'success',
        texto: `"${nuevo.nombre}" se agregó al catálogo.`,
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
        texto: obtenerMensajeError(e),
      })
    } finally {
      setGuardando(false)
    }
  }

  // INICIAR EDICIÓN — SOLO ADMIN.
  const empezarEdicion = (p: ProductoApi) => {
    if (soloLectura || guardando) return

    setEditandoId(p.id)

    setEdicion({
      nombre: p.nombre,
      precio: p.precio,
      categoria: p.categoria ?? '',
      stock: stockDe(p.id),
    })

    setMensaje(null)
  }

  const cancelarEdicion = () => {
    setEditandoId(null)
    setEdicion(null)
  }

  // GUARDAR CAMBIOS — SOLO ADMIN.
  const guardar = async (p: ProductoApi) => {
    if (soloLectura || !edicion || guardando) return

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
        texto: 'Revisa el nombre, categoría, precio y stock.',
      })
      return
    }

    setGuardando(true)
    setMensaje(null)

    try {
      await actualizarProductoApi({
        ...p,
        nombre: edicion.nombre.trim(),
        precio: edicion.precio,
        categoria: edicion.categoria,
      })

      const inventario = inventarios.datos.find(
        (i) => i.productoId === p.id
      )

      if (inventario) {
        if (inventario.cantidadDisponible !== edicion.stock) {
          await actualizarInventario({
            ...inventario,
            cantidadDisponible: edicion.stock,
          })
        }
      } else {
        await crearInventario(p.id, edicion.stock, 3)
      }

      setMensaje({
        tipo: 'success',
        texto: `"${edicion.nombre}" se actualizó correctamente.`,
      })

      cancelarEdicion()

      productos.recargar()
      inventarios.recargar()

    } catch (e) {
      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })
    } finally {
      setGuardando(false)
    }
  }

  // ELIMINAR PRODUCTO — SOLO ADMIN.
  const eliminar = async (p: ProductoApi) => {
    if (
      soloLectura ||
      guardando ||
      editandoId !== null ||
      formularioAbierto
    ) return

    const confirmado = window.confirm(
      `¿Estás seguro de que deseas eliminar "${p.nombre}"?\n\n` +
      'Esta acción no se puede deshacer.'
    )

    if (!confirmado) return

    setGuardando(true)
    setMensaje(null)

    try {
      await eliminarProductoApi(p.id)

      setMensaje({
        tipo: 'success',
        texto: `"${p.nombre}" se eliminó correctamente.`,
      })

      setPagina(
        Math.min(
          paginaActual,
          Math.max(1, Math.ceil((cantidad - 1) / porPagina))
        )
      )

      productos.recargar()
      inventarios.recargar()

    } catch (e) {
      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })
    } finally {
      setGuardando(false)
    }
  }

  const limpiarFiltros = () => {
    setBusqueda('')
    setCategoriaFiltro('')
    setPagina(1)
  }

  const cargando =
    productos.cargando || inventarios.cargando

  const error =
    productos.error ?? inventarios.error

  const bloqueado =
    guardando || (!soloLectura && editandoId !== null)

  return (
    <>
      {/* ENCABEZADO SEGÚN EL ROL */}

      {soloLectura ? (
        <div className="mb-4">
          <h3 className="fw-bold">Productos</h3>

          <p className="text-muted">
            Consulta el catálogo, precios y existencias.
          </p>

          <span className="badge bg-secondary">
            Solo lectura
          </span>
        </div>
      ) : (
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
      )}

      {/* FORMULARIO EXCLUSIVO DEL ADMIN */}

      {!soloLectura && formularioAbierto && (
        <FormularioProducto
          tematicas={tematicas}
          guardando={guardando}
          onGuardar={crear}
        />
      )}

      {/* MENSAJES */}

      {mensaje && (
        <div
          className={`alert alert-${mensaje.tipo}`}
          role="alert"
        >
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
          <div
            className="spinner-border text-rosa"
            role="status"
          />

          <p className="text-muted mt-3">
            Cargando productos...
          </p>
        </div>
      )}

      {!cargando && !error && (
        <>
          {/* INDICADORES */}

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

          {/* BUSCADOR Y FILTROS */}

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

          {/* TABLA DE PRODUCTOS */}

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

                    {!soloLectura && (
                      <th className="text-end pe-3">
                        Acciones
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody>

                  {productosPagina.map((p) => {
                    const stock = stockDe(p.id)

                    const enEdicion =
                      !soloLectura &&
                      editandoId === p.id &&
                      edicion

                    return (
                      <tr key={p.id}>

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
                                value={enEdicion.nombre}
                                onChange={(e) =>
                                  setEdicion({
                                    ...enEdicion,
                                    nombre: e.target.value,
                                  })
                                }
                              />
                            </td>

                            <td>
                              <select
                                className="form-select form-select-sm"
                                aria-label="Categoría del producto"
                                disabled={guardando}
                                value={enEdicion.categoria}
                                onChange={(e) =>
                                  setEdicion({
                                    ...enEdicion,
                                    categoria: e.target.value,
                                  })
                                }
                              >
                                <option value="" disabled>
                                  Seleccionar
                                </option>

                                {[...new Set([
                                  ...categorias,
                                  enEdicion.categoria,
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
                                value={enEdicion.precio}
                                onChange={(e) =>
                                  setEdicion({
                                    ...enEdicion,
                                    precio: Number(e.target.value),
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
                                value={enEdicion.stock}
                                onChange={(e) =>
                                  setEdicion({
                                    ...enEdicion,
                                    stock: Number(e.target.value),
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

                            {/* ACCIONES EXCLUSIVAS DEL ADMIN */}

                            {!soloLectura && (
                              <td className="text-end text-nowrap pe-3">

                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-primary me-2"
                                  disabled={bloqueado || formularioAbierto}
                                  onClick={() => empezarEdicion(p)}
                                >
                                  <i className="bi bi-pencil me-1"></i>
                                  Editar
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  title={`Eliminar ${p.nombre}`}
                                  aria-label={`Eliminar ${p.nombre}`}
                                  disabled={bloqueado || formularioAbierto}
                                  onClick={() => eliminar(p)}
                                >
                                  <i className="bi bi-trash me-1"></i>
                                  Eliminar
                                </button>

                              </td>
                            )}
                          </>
                        )}

                      </tr>
                    )
                  })}

                  {cantidad === 0 && (
                    <tr>
                      <td
                        colSpan={soloLectura ? 6 : 7}
                        className="text-center py-5"
                      >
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

            {/* PAGINACIÓN */}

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

              {!soloLectura && editandoId !== null && (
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