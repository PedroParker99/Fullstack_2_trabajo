/*
 * SeccionDescuentos.tsx — ADMINISTRACIÓN DE CUPONES
 *
 * Permite listar, crear, activar, desactivar
 * y eliminar cupones de descuento.
 */

import { useState } from 'react'
import { useDatosApi } from '../../hooks/useDatosApi'
import type { Cupon } from '../../models/Cupon'

import {
  actualizarCupon,
  crearCupon,
  eliminarCupon,
  estadoCupon,
  obtenerCupones,
} from '../../services/cuponService'

import type { NuevoCupon } from '../../services/cuponService'
import { obtenerMensajeError } from '../../utils/errores'
import EncabezadoSeccion from './EncabezadoSeccion'
import FormularioCupon from './FormularioCupon'

const colorEstado: Record<string, string> = {
  Activo: 'bg-success',
  Programado: 'bg-info text-dark',
  Agotado: 'bg-warning text-dark',
  Vencido: 'bg-secondary',
  Inactivo: 'bg-dark',
}

const fechaLegible = (fecha: string) =>
  fecha.split('-').reverse().join('-')

function SeccionDescuentos() {

  const cupones = useDatosApi(obtenerCupones, [])

  const [formularioAbierto, setFormularioAbierto] =
    useState(false)

  const [guardando, setGuardando] = useState(false)

  const [mensaje, setMensaje] = useState<{
    tipo: 'success' | 'danger'
    texto: string
  } | null>(null)

  const hoy = new Date().toLocaleDateString('sv-SE')

  // CREAR CUPÓN
  const crear = async (datos: NuevoCupon) => {

    if (guardando) return

    setGuardando(true)
    setMensaje(null)

    try {

      const nuevo = await crearCupon(datos)

      setMensaje({
        tipo: 'success',
        texto: `Cupón ${nuevo.codigo} creado (${nuevo.descuento}% de descuento).`,
      })

      setFormularioAbierto(false)
      cupones.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  // ACTIVAR O DESACTIVAR CUPÓN
  const alternarActivo = async (cupon: Cupon) => {

    if (guardando || formularioAbierto) return

    setGuardando(true)
    setMensaje(null)

    try {

      await actualizarCupon({
        ...cupon,
        activo: !cupon.activo,
      })

      setMensaje({
        tipo: 'success',
        texto: `Cupón ${cupon.codigo} ${
          cupon.activo ? 'desactivado' : 'activado'
        }.`,
      })

      cupones.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  // ELIMINAR CUPÓN
  const eliminar = async (cupon: Cupon) => {

    if (guardando || formularioAbierto) return

    const confirmado = window.confirm(
      `¿Deseas eliminar el cupón "${cupon.codigo}"?\n\n` +
      'Esta acción no se puede deshacer.'
    )

    if (!confirmado) return

    setGuardando(true)
    setMensaje(null)

    try {

      await eliminarCupon(cupon.id)

      setMensaje({
        tipo: 'success',
        texto: `Cupón ${cupon.codigo} eliminado correctamente.`,
      })

      cupones.recargar()

    } catch (e) {

      setMensaje({
        tipo: 'danger',
        texto: obtenerMensajeError(e),
      })

    } finally {

      setGuardando(false)

    }
  }

  return (
    <>
      <EncabezadoSeccion
        titulo="Descuentos"
        descripcion="Administra los cupones de descuento de la tienda."
        textoBoton="Nuevo cupón"
        formularioAbierto={formularioAbierto}
        onAlternar={() => {
          if (!guardando) {
            setFormularioAbierto((abierto) => !abierto)
          }
        }}
      />

      {formularioAbierto && (
        <FormularioCupon
          guardando={guardando}
          onGuardar={crear}
        />
      )}

      {mensaje && (
        <div
          className={`alert alert-${mensaje.tipo}`}
          role="alert"
        >
          {mensaje.texto}
        </div>
      )}

      {cupones.error && (
        <div className="alert alert-danger" role="alert">
          {cupones.error}
        </div>
      )}

      {cupones.cargando && (
        <div className="text-center py-5">
          <div
            className="spinner-border text-rosa"
            role="status"
          />
          <p className="text-muted mt-3">
            Cargando cupones...
          </p>
        </div>
      )}

      {!cupones.cargando && !cupones.error && (

        <div className="card border-0 shadow-sm">

          <div className="table-responsive">

            <table className="table table-hover align-middle mb-0">

              <thead className="table-light">

                <tr>
                  <th>Código</th>
                  <th>Descripción</th>
                  <th>Descuento</th>
                  <th>Vigencia</th>
                  <th>Usos</th>
                  <th>Estado</th>
                  <th className="text-end pe-3">
                    Acciones
                  </th>
                </tr>

              </thead>

              <tbody>

                {cupones.datos.map((c) => {

                  const estado = estadoCupon(c, hoy)

                  return (

                    <tr key={c.id}>

                      <td className="fw-bold">
                        {c.codigo}
                      </td>

                      <td>{c.descripcion}</td>

                      <td>{c.descuento}%</td>

                      <td className="small text-nowrap">
                        {fechaLegible(c.fechaInicio)}
                        {' al '}
                        {fechaLegible(c.fechaVencimiento)}
                      </td>

                      <td className="text-nowrap">
                        {c.usosActuales} / {c.limiteUsos}
                      </td>

                      <td>
                        <span className={`badge ${colorEstado[estado]}`}>
                          {estado}
                        </span>
                      </td>

                      <td className="text-end text-nowrap pe-3">

                        <button
                          type="button"
                          className={`btn btn-sm me-2 ${
                            c.activo
                              ? 'btn-outline-secondary'
                              : 'btn-outline-success'
                          }`}
                          disabled={guardando || formularioAbierto}
                          onClick={() => alternarActivo(c)}
                        >
                          <i className={`bi ${
                            c.activo
                              ? 'bi-pause-circle'
                              : 'bi-play-circle'
                          } me-1`}></i>

                          {c.activo ? 'Desactivar' : 'Activar'}

                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          disabled={guardando || formularioAbierto}
                          title={`Eliminar ${c.codigo}`}
                          aria-label={`Eliminar ${c.codigo}`}
                          onClick={() => eliminar(c)}
                        >
                          <i className="bi bi-trash me-1"></i>
                          Eliminar
                        </button>

                      </td>

                    </tr>
                  )
                })}

              </tbody>

            </table>

          </div>

          {cupones.datos.length === 0 && (
            <p className="text-center text-muted py-4 mb-0">
              Todavía no hay cupones.
            </p>
          )}

        </div>
      )}

    </>
  )
}

export default SeccionDescuentos