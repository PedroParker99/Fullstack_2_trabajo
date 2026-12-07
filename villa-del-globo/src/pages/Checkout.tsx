/*
 * Checkout.tsx — PÁGINA PARA FINALIZAR LA COMPRA (LA MÁS IMPORTANTE)
 *
 * El flujo completo de una compra es así:
 *   1. Elegir una dirección guardada o escribir una nueva (región -> comuna).
 *   2. (Opcional) Aplicar un cupón: se valida en ms_cupon.
 *   3. "Confirmar pedido": se revisa el stock actualizado, se guarda la dirección
 *      nueva en ms_direccion y se crea el pedido en ms_pedido (queda PENDIENTE).
 *   4. Aparece el FormularioPago: se "paga" (pago simulado) en ms_pedido.
 *   5. Resultado: CONFIRMADO (aprobado, se vacía el carrito) o
 *      CANCELADO (rechazado, por ejemplo con una tarjeta terminada en 0000).
 *
 * Según el estado, la página muestra una pantalla distinta (por eso hay varios
 * "return" antes del principal): pago aprobado, pago rechazado, formulario de pago,
 * carrito vacío o sin sesión. El último return es el checkout normal.
 */
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router'

import { useCarrito } from '../hooks/useCarrito'
import { useDatosApi } from '../hooks/useDatosApi'
import { useSesion } from '../hooks/useSesion'

import CampoCupon from '../components/checkout/CampoCupon'
import FormularioPago from '../components/checkout/FormularioPago'

import type { Cupon } from '../models/Cupon'
import type { Pedido } from '../models/Pedido'
import type { Direccion } from '../models/Direccion'

import {
  crearDireccion,
  direccionVacia,
  obtenerDireccionesUsuario
} from '../services/direccionService'

import type { DatosDireccion } from '../services/direccionService'

import {
  obtenerRegiones,
  obtenerComunas,
  textoUbicacion
} from '../services/ubicacionService'

import { obtenerProductosApi } from '../services/productoApiService'
import { calcularDescuento } from '../services/cuponService'
import { crearPedido, pagarPedido } from '../services/pedidoService'

import type { DatosPago } from '../services/pedidoService'

import { obtenerMensajeError } from '../utils/errores'
import { formatearPrecio } from '../utils/formato'

function Checkout() {

  const { items, total, vaciar } = useCarrito()
  const { usuario } = useSesion()

  // ?. y ?? juntos: si no hay usuario, usuarioId queda en null sin que se caiga la página.
  const usuarioId = usuario?.id ?? null

  // DIRECCIONES GUARDADAS
  // useCallback "congela" esta función mientras no cambie el usuario.
  // Así useDatosApi no vuelve a pedir las direcciones en cada render.
  const cargarDirecciones = useCallback(
    () => usuarioId
      ? obtenerDireccionesUsuario(usuarioId)
      : Promise.resolve([]),
    [usuarioId]
  )

  const direcciones = useDatosApi(cargarDirecciones, [])

  const [direccionesNuevas, setDireccionesNuevas] =
    useState<Direccion[]>([])

  // Junto las direcciones que vinieron del backend con las que se crearon recién,
  // sin repetir ninguna (some revisa si ya estaba por su id).
  const listaDirecciones = [
    ...direcciones.datos,
    ...direccionesNuevas.filter(
      (nueva) => !direcciones.datos.some(
        (existente) => existente.id === nueva.id
      )
    )
  ].filter((direccion) => direccion.usuarioId === usuarioId)

  // ESTADOS DEL FORMULARIO
  const [direccionElegida, setDireccionElegida] =
    useState<number | null>(null)

  const [usarNuevaDireccion, setUsarNuevaDireccion] =
    useState(false)

  const [datosDireccion, setDatosDireccion] =
    useState<DatosDireccion>({ ...direccionVacia })

  const [predeterminada, setPredeterminada] =
    useState(false)

  const [enviando, setEnviando] = useState(false)

  const [error, setError] =
    useState<string | null>(null)

  const [cupon, setCupon] =
    useState<Cupon | null>(null)

  const [pedidoCreado, setPedidoCreado] =
    useState<Pedido | null>(null)

  const [pedidoPagado, setPedidoPagado] =
    useState<Pedido | null>(null)

  // useRef funciona como un "candado": evita que un doble clic cree dos pedidos.
  // A diferencia de useState, cambiarlo no vuelve a dibujar la página.
  const procesandoRef = useRef(false)

  // REGIONES Y COMUNAS
  const regiones = obtenerRegiones()
  const comunas = obtenerComunas(datosDireccion.region)

  // Muestro el formulario de dirección nueva si la persona lo pidió o si no tiene ninguna guardada.
  const mostrarFormulario =
    usarNuevaDireccion || listaDirecciones.length === 0

  // Dirección elegida; si no eligió, la predeterminada; si no, la primera.
  const direccionSeleccionada =
    listaDirecciones.find((d) => d.id === direccionElegida)
    ?? listaDirecciones.find((d) => d.predeterminada)
    ?? listaDirecciones[0]

  const direccionId = direccionSeleccionada?.id ?? null

  // TOTALES
  const descuento = cupon
    ? calcularDescuento(total, cupon.descuento)
    : 0

  // Esto es solo para mostrar; el total oficial lo calcula ms_pedido.
  const totalConDescuento = total - descuento

  // ACTUALIZAR CAMPOS
  const cambiarCampo = (
    campo: keyof DatosDireccion,
    valor: string
  ) => {
    setDatosDireccion((actual) => ({
      ...actual,
      [campo]: valor
    }))

    setError(null)
  }

  const cambiarRegion = (region: string) => {
    setDatosDireccion((actual) => ({
      ...actual,
      region,
      comuna: '',
      ciudad: ''
    }))

    setError(null)
  }

  // VALIDAR DIRECCIÓN NUEVA
  // La dirección nueva está completa si tiene calle, número, ciudad, región y comuna válidas.
  const direccionCompleta =
    datosDireccion.calle.trim() !== '' &&
    datosDireccion.numero.trim() !== '' &&
    datosDireccion.ciudad.trim() !== '' &&
    regiones.includes(datosDireccion.region) &&
    comunas.includes(datosDireccion.comuna)

  const compraBloqueada = items.some(
    ({ producto, cantidad }) =>
      !producto.disponible ||
      (
        producto.stock !== undefined &&
        cantidad > producto.stock
      )
  )

  // Se ejecuta con el botón "Continuar al pago".
  // try / catch / finally: intenta crear el pedido; si algo falla muestra el error;
  // y al final (pase lo que pase) suelta el candado y el "enviando".
  // CREAR PEDIDO
  const confirmarPedido = async () => {

    if (
      usuarioId === null ||
      items.length === 0 ||
      procesandoRef.current ||
      direcciones.cargando ||
      direcciones.error
    ) return

    if (mostrarFormulario && !direccionCompleta) {
      setError('Completa todos los datos de entrega obligatorios.')
      return
    }

    if (!mostrarFormulario && direccionId === null) {
      setError('Selecciona una dirección de entrega.')
      return
    }

    procesandoRef.current = true
    setEnviando(true)
    setError(null)

    try {

      // VALIDAR STOCK ACTUALIZADO
      const productosActualizados =
        await obtenerProductosApi()

      for (const item of items) {

        const productoActual =
          productosActualizados.find(
            (p) => p.id === item.producto.id
          )

        if (!productoActual) {
          throw new Error(
            `El producto ${item.producto.nombre} ya no está disponible.`
          )
        }

        if (
          !productoActual.disponible ||
          productoActual.stock === undefined ||
          productoActual.stock < item.cantidad
        ) {
          throw new Error(
            `Stock insuficiente para ${productoActual.nombre}. ` +
            `Unidades disponibles: ${productoActual.stock ?? 0}.`
          )
        }

        if (productoActual.precio !== item.producto.precio) {
          throw new Error(
            `El precio de ${productoActual.nombre} ha cambiado. ` +
            'Vuelve a agregar el producto al carrito.'
          )
        }
      }

      let idEntrega = direccionId

      // GUARDAR NUEVA DIRECCIÓN AUTOMÁTICAMENTE
      if (mostrarFormulario) {

        const nuevaDireccion = await crearDireccion(
          usuarioId,
          {
            calle: datosDireccion.calle.trim(),
            numero: datosDireccion.numero.trim(),
            departamento:
              datosDireccion.departamento?.trim() || null,
            region: datosDireccion.region,
            comuna: datosDireccion.comuna,
            ciudad: datosDireccion.ciudad.trim(),
            referencia:
              datosDireccion.referencia?.trim() || null,
          },
          listaDirecciones.length === 0 || predeterminada
        )

        idEntrega = nuevaDireccion.id

        setDireccionesNuevas((actual) => [
          ...actual,
          nuevaDireccion
        ])

        setDireccionElegida(nuevaDireccion.id)
        setUsarNuevaDireccion(false)
        setDatosDireccion({ ...direccionVacia })
        setPredeterminada(false)
      }

      if (idEntrega === null) {
        throw new Error(
          'No se pudo obtener la dirección de entrega.'
        )
      }

      // CREAR PEDIDO CON DIRECCIÓN GUARDADA
      const pedido = await crearPedido(
        usuarioId,
        idEntrega,
        items,
        cupon?.codigo
      )

      setPedidoCreado(pedido)

    } catch (e) {

      setError(obtenerMensajeError(e))

    } finally {

      procesandoRef.current = false
      setEnviando(false)

    }
  }

  // Manda el pago simulado a ms_pedido y guarda el resultado (CONFIRMADO o CANCELADO).
  // PROCESAR PAGO
  const pagar = async (datos: DatosPago) => {

    if (!pedidoCreado || procesandoRef.current) return

    procesandoRef.current = true
    setEnviando(true)
    setError(null)

    try {

      const resultado = await pagarPedido(
        pedidoCreado.id,
        datos
      )

      setPedidoPagado(resultado)

      if (resultado.estado === 'CONFIRMADO') {
        vaciar()
      }

    } catch (e) {

      setError(obtenerMensajeError(e))

    } finally {

      procesandoRef.current = false
      setEnviando(false)

    }
  }

  // Si el pago fue rechazado, borro el pedido de la pantalla para volver a intentar.
  // REINTENTAR COMPRA
  const intentarDeNuevo = () => {
    setPedidoCreado(null)
    setPedidoPagado(null)
    setError(null)
  }

  // PAGO APROBADO
  if (pedidoPagado?.estado === 'CONFIRMADO') {

    return (
      <main className="container py-5">

        <div className="checkout-confirmacion bg-white rounded-4 shadow-sm p-5 text-center">

          <i className="bi bi-check-circle-fill text-success display-4"></i>

          <h1 className="fw-bold mt-3">
            ¡Compra realizada con éxito!
          </h1>

          <p className="text-muted">
            Tu pedido #{pedidoPagado.id} ha sido confirmado.
          </p>

          {!!pedidoPagado.descuento && (
            <p className="text-success">
              Descuento {pedidoPagado.codigoCupon}:{' '}
              −{formatearPrecio(pedidoPagado.descuento)}
            </p>
          )}

          <p className="fs-4 fw-bold text-rosa">
            Total pagado: {formatearPrecio(pedidoPagado.total)}
          </p>

          <p className="text-muted">
            Dirección de entrega:
          </p>

          <p className="fw-semibold">
            {pedidoPagado.direccionEntrega}
          </p>

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">

            <Link
              to="/perfil"
              className="btn btn-outline-secondary"
            >
              Ver mis compras
            </Link>

            <Link
              to="/coleccion"
              className="btn btn-rosa"
            >
              Seguir comprando
            </Link>

          </div>

        </div>
      </main>
    )
  }

  // PAGO RECHAZADO
  if (pedidoPagado?.estado === 'CANCELADO') {

    return (
      <main className="container py-5">

        <div className="bg-white rounded-4 shadow-sm p-5 text-center">

          <i className="bi bi-x-circle-fill text-danger display-4"></i>

          <h1 className="fw-bold mt-3">
            Pago rechazado
          </h1>

          <p className="text-muted">
            Tu pedido #{pedidoPagado.id} fue cancelado.
            No se realizó ningún cobro y tu carrito
            permanece guardado.
          </p>

          <button
            type="button"
            className="btn btn-rosa"
            onClick={intentarDeNuevo}
          >
            Intentar nuevamente
          </button>

        </div>

      </main>
    )
  }

  // FORMULARIO DE PAGO
  if (pedidoCreado) {

    return (
      <FormularioPago
        pedido={pedidoCreado}
        procesando={enviando}
        error={error}
        onPagar={pagar}
      />
    )
  }

  // CARRITO VACÍO
  if (items.length === 0) {

    return (
      <main className="container py-5 text-center">

        <i className="bi bi-bag fs-1 text-muted"></i>

        <h1 className="fw-bold mt-3">
          Tu carrito está vacío
        </h1>

        <Link
          to="/coleccion"
          className="btn btn-rosa mt-3"
        >
          Explorar productos
        </Link>

      </main>
    )
  }

  // SIN SESIÓN
  if (!usuario) {

    return (
      <main className="container py-5 text-center">

        <i className="bi bi-person-lock fs-1 text-muted"></i>

        <h1 className="fw-bold mt-3">
          Inicia sesión para comprar
        </h1>

        <p className="text-muted">
          Tu carrito se mantiene guardado.
        </p>

        <div className="d-flex justify-content-center gap-3">

          <Link to="/ingresar" className="btn btn-rosa">
            Iniciar sesión
          </Link>

          <Link
            to="/registro"
            className="btn btn-outline-secondary"
          >
            Crear cuenta
          </Link>

        </div>

      </main>
    )
  }

  // CHECKOUT PRINCIPAL
  return (
    <main className="container py-5 vdg-checkout">

      {/* NAVEGACIÓN */}
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">

          <li className="breadcrumb-item">
            <Link to="/">Inicio</Link>
          </li>

          <li className="breadcrumb-item">
            <Link to="/carrito">Mi carrito</Link>
          </li>

          <li
            className="breadcrumb-item active"
            aria-current="page"
          >
            Finalizar compra
          </li>

        </ol>
      </nav>

      <h1 className="fw-bold mb-4">
        Finalizar compra
      </h1>

      {/* ETAPAS */}
      <div className="checkout-pasos d-flex flex-wrap gap-3 mb-4">

        <span className="text-rosa fw-bold">
          1. Entrega
        </span>

        <i className="bi bi-chevron-right"></i>

        <span className="text-muted">
          2. Pago
        </span>

        <i className="bi bi-chevron-right"></i>

        <span className="text-muted">
          3. Confirmación
        </span>

      </div>

      <div className="row g-4">

        {/* DATOS DE ENTREGA */}
        <section className="col-lg-7">

          <div className="card border rounded-4 p-4 checkout-entrega">

            <h4 className="fw-bold mb-3">
              <i className="bi bi-geo-alt text-rosa me-2"></i>
              Datos de entrega
            </h4>

            <p className="text-muted">
              Indícanos dónde quieres recibir tu pedido.
            </p>

            {direcciones.cargando && (
              <div className="text-center py-4">
                <div
                  className="spinner-border text-rosa"
                  role="status"
                />
                <p className="text-muted mt-2">
                  Cargando direcciones...
                </p>
              </div>
            )}

            {direcciones.error && (
              <div className="alert alert-danger">
                {direcciones.error}

                <button
                  type="button"
                  className="btn btn-outline-danger d-block mt-2"
                  onClick={() => window.location.reload()}
                >
                  Reintentar
                </button>
              </div>
            )}

            {!direcciones.cargando && !direcciones.error && (

              <fieldset disabled={enviando}>

                {/* ELEGIR TIPO DE DIRECCIÓN */}
                {listaDirecciones.length > 0 && (
                  <div className="mb-4">

                    <div className="form-check mb-3">

                      <input
                        type="radio"
                        className="form-check-input"
                        name="tipoDireccion"
                        id="direccionGuardada"
                        checked={!mostrarFormulario}
                        onChange={() => {
                          setUsarNuevaDireccion(false)
                          setError(null)
                        }}
                      />

                      <label
                        className="form-check-label"
                        htmlFor="direccionGuardada"
                      >
                        Utilizar una dirección guardada
                      </label>

                    </div>

                    <div className="form-check">

                      <input
                        type="radio"
                        className="form-check-input"
                        name="tipoDireccion"
                        id="direccionNueva"
                        checked={mostrarFormulario}
                        onChange={() => {
                          setUsarNuevaDireccion(true)
                          setError(null)
                        }}
                      />

                      <label
                        className="form-check-label"
                        htmlFor="direccionNueva"
                      >
                        Ingresar una nueva dirección
                      </label>

                    </div>

                  </div>
                )}

                {/* DIRECCIONES EXISTENTES */}
                {!mostrarFormulario && (
                  <div>

                    <h6 className="fw-bold mb-3">
                      Selecciona tu dirección
                    </h6>

                    {listaDirecciones.map((d) => (

                      <label
                        key={d.id}
                        className={`card p-3 mb-3 checkout-direccion ${
                          direccionId === d.id
                            ? 'border-rosa border-2'
                            : ''
                        }`}
                        htmlFor={`direccion-${d.id}`}
                      >

                        <div className="form-check">

                          <input
                            className="form-check-input"
                            type="radio"
                            name="direccion"
                            id={`direccion-${d.id}`}
                            checked={direccionId === d.id}
                            onChange={() =>
                              setDireccionElegida(d.id)
                            }
                          />

                          <span className="fw-semibold">
                            {d.calle} {d.numero}
                            {d.departamento
                              ? `, ${d.departamento}`
                              : ''}
                          </span>

                          {d.predeterminada && (
                            <span className="badge bg-rosa ms-2">
                              Predeterminada
                            </span>
                          )}

                          <div className="small text-muted mt-1">
                            {textoUbicacion(
                              d.comuna,
                              d.ciudad,
                              d.region
                            )}
                          </div>

                          {d.referencia && (
                            <small className="text-muted">
                              Referencia: {d.referencia}
                            </small>
                          )}

                        </div>

                      </label>

                    ))}

                  </div>
                )}

                {/* FORMULARIO NUEVA DIRECCIÓN */}
                {mostrarFormulario && (

                  <div className="row g-3">

                    <div className="col-12">

                      <label
                        className="form-label"
                        htmlFor="entregaCalle"
                      >
                        Calle o avenida *
                      </label>

                      <input
                        id="entregaCalle"
                        type="text"
                        className="form-control"
                        placeholder="Ej. Avenida Principal"
                        autoComplete="address-line1"
                        value={datosDireccion.calle}
                        onChange={(e) =>
                          cambiarCampo('calle', e.target.value)
                        }
                      />

                    </div>

                    <div className="col-md-6">

                      <label
                        className="form-label"
                        htmlFor="entregaNumero"
                      >
                        Número *
                      </label>

                      <input
                        id="entregaNumero"
                        type="text"
                        className="form-control"
                        placeholder="Ej. 123"
                        value={datosDireccion.numero}
                        onChange={(e) =>
                          cambiarCampo('numero', e.target.value)
                        }
                      />

                    </div>

                    <div className="col-md-6">

                      <label
                        className="form-label"
                        htmlFor="entregaDepartamento"
                      >
                        Departamento / Casa
                      </label>

                      <input
                        id="entregaDepartamento"
                        type="text"
                        className="form-control"
                        placeholder="Opcional"
                        autoComplete="address-line2"
                        value={datosDireccion.departamento ?? ''}
                        onChange={(e) =>
                          cambiarCampo(
                            'departamento',
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* REGIÓN */}
                    <div className="col-12">

                      <label
                        className="form-label"
                        htmlFor="entregaRegion"
                      >
                        Región *
                      </label>

                      <select
                        id="entregaRegion"
                        className="form-select"
                        value={datosDireccion.region}
                        onChange={(e) =>
                          cambiarRegion(e.target.value)
                        }
                      >

                        <option value="">
                          Selecciona tu región
                        </option>

                        {regiones.map((region) => (
                          <option key={region} value={region}>
                            {region}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* COMUNA */}
                    <div className="col-md-6">

                      <label
                        className="form-label"
                        htmlFor="entregaComuna"
                      >
                        Comuna *
                      </label>

                      <select
                        id="entregaComuna"
                        className="form-select"
                        disabled={!datosDireccion.region}
                        value={datosDireccion.comuna}
                        onChange={(e) =>
                          cambiarCampo('comuna', e.target.value)
                        }
                      >

                        <option value="">
                          Selecciona tu comuna
                        </option>

                        {comunas.map((comuna) => (
                          <option key={comuna} value={comuna}>
                            {comuna}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* CIUDAD */}
                    <div className="col-md-6">

                      <label
                        className="form-label"
                        htmlFor="entregaCiudad"
                      >
                        Ciudad *
                      </label>

                      <input
                        id="entregaCiudad"
                        type="text"
                        className="form-control"
                        placeholder="Ingresa tu ciudad"
                        value={datosDireccion.ciudad}
                        onChange={(e) =>
                          cambiarCampo('ciudad', e.target.value)
                        }
                      />

                    </div>

                    {/* REFERENCIA */}
                    <div className="col-12">

                      <label
                        className="form-label"
                        htmlFor="entregaReferencia"
                      >
                        Referencia de entrega
                      </label>

                      <textarea
                        id="entregaReferencia"
                        className="form-control"
                        rows={3}
                        placeholder="Indicaciones adicionales para encontrar tu domicilio..."
                        value={datosDireccion.referencia ?? ''}
                        onChange={(e) =>
                          cambiarCampo(
                            'referencia',
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* GUARDADO AUTOMÁTICO */}
                    <div className="col-12">

                      <div className="alert alert-light border mb-3">

                        <i className="bi bi-check-circle text-success me-2"></i>

                        Esta dirección se guardará automáticamente
                        en tu cuenta al continuar al pago.

                      </div>

                      <div className="form-check">

                        <input
                          id="direccionPredeterminada"
                          type="checkbox"
                          className="form-check-input"
                          checked={
                            listaDirecciones.length === 0 ||
                            predeterminada
                          }
                          disabled={listaDirecciones.length === 0}
                          onChange={(e) =>
                            setPredeterminada(e.target.checked)
                          }
                        />

                        <label
                          className="form-check-label"
                          htmlFor="direccionPredeterminada"
                        >
                          Establecer como dirección predeterminada
                        </label>

                      </div>

                      <small className="text-muted d-block mt-2">
                        * Campos obligatorios
                      </small>

                    </div>

                  </div>
                )}

              </fieldset>
            )}

          </div>

        </section>

        {/* RESUMEN DEL PEDIDO */}
        <aside className="col-lg-5">

          <div className="card border rounded-4 p-4 checkout-resumen">

            <h4 className="fw-bold mb-4">
              Resumen del pedido
            </h4>

            <ul className="list-unstyled">

              {items.map(({ producto, cantidad }) => (

                <li
                  key={producto.id}
                  className="d-flex align-items-start gap-3 border-bottom pb-3 mb-3"
                >

                  <img
                    src={producto.imagen}
                    alt={producto.nombre}
                    width={60}
                    height={60}
                    className="rounded object-fit-cover"
                  />

                  <div className="flex-grow-1">

                    <p className="fw-semibold small mb-1">
                      {producto.nombre}
                    </p>

                    <small className="text-muted">
                      Cantidad: {cantidad}
                    </small>

                    {producto.stock !== undefined && (
                      <small
                        className={`d-block ${
                          producto.stock >= cantidad &&
                          producto.disponible
                            ? 'text-success'
                            : 'text-danger'
                        }`}
                      >
                        Stock disponible: {producto.stock}
                      </small>
                    )}

                  </div>

                  <strong className="small">
                    {formatearPrecio(
                      producto.precio * cantidad
                    )}
                  </strong>

                </li>
              ))}

            </ul>

            {/* CUPÓN */}
            <fieldset disabled={enviando}>

              <CampoCupon
                cupon={cupon}
                onAplicar={setCupon}
                onQuitar={() => setCupon(null)}
              />

            </fieldset>

            {/* TOTALES */}
            <div className="border-top pt-3 mt-3">

              <div className="d-flex justify-content-between mb-3">
                <span>Subtotal</span>

                <strong>
                  {formatearPrecio(total)}
                </strong>
              </div>

              {cupon && (
                <div className="d-flex justify-content-between text-success mb-3">

                  <span>
                    Descuento ({cupon.codigo})
                  </span>

                  <span>
                    −{formatearPrecio(descuento)}
                  </span>

                </div>
              )}

              <hr />

              <div className="d-flex justify-content-between align-items-center">

                <span className="fw-bold">
                  Total
                </span>

                <strong className="fs-3 text-rosa">
                  {formatearPrecio(totalConDescuento)}
                </strong>

              </div>

            </div>

            {/* MENSAJES */}
            {error && (
              <div
                className="alert alert-danger mt-3"
                role="alert"
              >
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
              </div>
            )}

            {compraBloqueada && (
              <div
                className="alert alert-warning mt-3"
                role="alert"
              >
                El stock guardado en tu carrito podría ser insuficiente.
                Se comprobarán las existencias actuales antes de crear el pedido.

                <Link to="/carrito" className="d-block mt-2">
                  Revisar carrito
                </Link>

              </div>
            )}

            {/* CONTINUAR AL PAGO */}
            <button
              type="button"
              className="btn btn-rosa w-100 py-3 mt-4 fw-semibold"
              disabled={
                enviando ||
                direcciones.cargando ||
                !!direcciones.error ||
                (
                  mostrarFormulario
                    ? !direccionCompleta
                    : direccionId === null
                )
              }
              onClick={confirmarPedido}
            >

              {enviando ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Procesando pedido...
                </>
              ) : (
                <>
                  Continuar al pago
                  <i className="bi bi-arrow-right ms-2"></i>
                </>
              )}

            </button>

            <Link
              to="/carrito"
              className="btn btn-outline-secondary w-100 mt-2"
            >
              Volver al carrito
            </Link>

            <p className="text-muted text-center small mt-3 mb-0">
              <i className="bi bi-lock me-1"></i>
              Pago simulado — Proyecto académico
            </p>

          </div>

        </aside>

      </div>

    </main>
  )
}

export default Checkout