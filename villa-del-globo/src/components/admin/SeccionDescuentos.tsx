/*
 * SeccionDescuentos.tsx — SECCIÓN "DESCUENTOS" (CUPONES) DEL PANEL ADMIN
 *
 * Lista los cupones de ms_cupon (puerto 8088) con su estado de color
 * (Activo, Inactivo, Vencido, Agotado, Programado), permite crear uno nuevo
 * y activarlo o desactivarlo con un botón.
 */
import { useState } from 'react'
import { useDatosApi } from '../../hooks/useDatosApi'
import type { Cupon } from '../../models/Cupon'
import { actualizarCupon, crearCupon, estadoCupon, obtenerCupones } from '../../services/cuponService'
import type { NuevoCupon } from '../../services/cuponService'
import { obtenerMensajeError } from '../../utils/errores'
import EncabezadoSeccion from './EncabezadoSeccion'
import FormularioCupon from './FormularioCupon'

// Record<string, string> = un objeto que relaciona cada estado con su color de Bootstrap.
const colorEstado: Record<string, string> = {
  Activo: 'bg-success',
  Programado: 'bg-info text-dark',
  Agotado: 'bg-warning text-dark',
  Vencido: 'bg-secondary',
  Inactivo: 'bg-dark',
}

// "15-12-2026" en vez de "2026-12-15", que es más fácil de leer
const fechaLegible = (fecha: string) => fecha.split('-').reverse().join('-')

// Sección "Descuentos" del admin (como adminDescuentos.html):
// lista los cupones de ms_cupon, permite crear uno nuevo y activarlos o desactivarlos.
function SeccionDescuentos() {
  const cupones = useDatosApi(obtenerCupones, [])
  const [formularioAbierto, setFormularioAbierto] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null)
  const hoy = new Date().toLocaleDateString('sv-SE') // AAAA-MM-DD

  // POST a ms_cupon. Si sale bien: aviso, cierro el formulario y recargo la lista.
  const crear = async (datos: NuevoCupon) => {
    setGuardando(true)
    setMensaje(null)
    try {
      const nuevo = await crearCupon(datos)
      setMensaje({ tipo: 'success', texto: `Cupón ${nuevo.codigo} creado (${nuevo.descuento}% de descuento).` })
      setFormularioAbierto(false)
      cupones.recargar()
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: obtenerMensajeError(e) })
    } finally {
      setGuardando(false)
    }
  }

  // Activar o desactivar: se manda el mismo cupón con "activo" al revés
  const alternarActivo = async (cupon: Cupon) => {
    setMensaje(null)
    try {
      await actualizarCupon({ ...cupon, activo: !cupon.activo })
      setMensaje({
        tipo: 'success',
        texto: `Cupón ${cupon.codigo} ${cupon.activo ? 'desactivado' : 'activado'}.`,
      })
      cupones.recargar()
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: obtenerMensajeError(e) })
    }
  }

  return (
    <>
      <EncabezadoSeccion
        titulo="Descuentos"
        descripcion="Cupones de descuento de ms_cupon (puerto 8088)."
        textoBoton="Nuevo cupón"
        formularioAbierto={formularioAbierto}
        onAlternar={() => setFormularioAbierto((abierto) => !abierto)}
      />

      {formularioAbierto && <FormularioCupon guardando={guardando} onGuardar={crear} />}

      {mensaje && <div className={`alert alert-${mensaje.tipo}`}>{mensaje.texto}</div>}
      {cupones.error && <div className="alert alert-danger">{cupones.error}</div>}
      {cupones.cargando && <div className="spinner-border text-rosa" role="status"></div>}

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
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cupones.datos.map((c) => {
                  const estado = estadoCupon(c, hoy)
                  return (
                    <tr key={c.id}>
                      <td className="fw-bold">{c.codigo}</td>
                      <td>{c.descripcion}</td>
                      <td>{c.descuento}%</td>
                      <td className="small text-nowrap">
                        {fechaLegible(c.fechaInicio)} al {fechaLegible(c.fechaVencimiento)}
                      </td>
                      <td>{c.usosActuales} / {c.limiteUsos}</td>
                      <td><span className={`badge ${colorEstado[estado]}`}>{estado}</span></td>
                      <td className="text-end">
                        <button
                          type="button"
                          className={`btn btn-sm ${c.activo ? 'btn-outline-danger' : 'btn-outline-success'}`}
                          onClick={() => alternarActivo(c)}
                        >
                          {c.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {cupones.datos.length === 0 && (
            <p className="text-center text-muted py-4 mb-0">Todavía no hay cupones.</p>
          )}
        </div>
      )}
    </>
  )
}

export default SeccionDescuentos
