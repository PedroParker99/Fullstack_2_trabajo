/*
 * FormularioCupon.tsx — EL ADMIN CREA UN CUPÓN DE DESCUENTO
 *
 * Pide: código, descripción, % de descuento, fechas y límite de usos.
 * Valida con validarCuponNuevo (utils/validacionesAdmin.ts) y, si todo está bien,
 * llama a onGuardar() que es la función de SeccionDescuentos que hace el POST a ms_cupon.
 * El código se guarda en MAYÚSCULAS para que "fiesta20" y "FIESTA20" sean lo mismo.
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { NuevoCupon } from '../../services/cuponService'
import { validarCuponNuevo } from '../../utils/validacionesAdmin'

interface FormularioCuponProps {
  guardando: boolean
  onGuardar: (datos: NuevoCupon) => void
}

// Fecha de hoy en formato AAAA-MM-DD (el que usan los <input type="date">)
const hoy = () => new Date().toLocaleDateString('sv-SE')

// Formulario para que el admin cree un cupón nuevo a mano.
function FormularioCupon({ guardando, onGuardar }: FormularioCuponProps) {
  const [codigo, setCodigo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [descuento, setDescuento] = useState(10)
  const [fechaInicio, setFechaInicio] = useState(hoy())
  const [fechaVencimiento, setFechaVencimiento] = useState('')
  const [limiteUsos, setLimiteUsos] = useState(100)
  const [error, setError] = useState<string | null>(null)

  // Al enviar: evito que se recargue la página, valido y si hay error lo muestro.
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const problema = validarCuponNuevo({ codigo, descuento, fechaInicio, fechaVencimiento, limiteUsos })
    if (problema) {
      setError(problema)
      return
    }
    setError(null)
    onGuardar({
      codigo: codigo.trim().toUpperCase(),
      descripcion: descripcion.trim() || `${descuento}% de descuento`,
      descuento,
      fechaInicio,
      fechaVencimiento,
      limiteUsos,
      activo: true,
    })
  }

  return (
    <form onSubmit={enviar} className="card border-0 shadow-sm p-4 mb-4" noValidate>
      <h5 className="fw-bold mb-3">Nuevo cupón</h5>
      <div className="row g-3">
        <div className="col-md-4">
          <label htmlFor="cuponCodigo" className="form-label small">Código</label>
          <input id="cuponCodigo" className="form-control text-uppercase" placeholder="NAVIDAD15"
            value={codigo} onChange={(e) => setCodigo(e.target.value)} />
        </div>
        <div className="col-md-8">
          <label htmlFor="cuponDescripcion" className="form-label small">Descripción</label>
          <input id="cuponDescripcion" className="form-control" placeholder="15% de descuento en Navidad"
            value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
        </div>
        <div className="col-md-3">
          <label htmlFor="cuponDescuento" className="form-label small">Descuento (%)</label>
          <input id="cuponDescuento" type="number" min={1} max={100} className="form-control"
            value={descuento} onChange={(e) => setDescuento(Number(e.target.value))} />
        </div>
        <div className="col-md-3">
          <label htmlFor="cuponInicio" className="form-label small">Desde</label>
          <input id="cuponInicio" type="date" className="form-control"
            value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
        </div>
        <div className="col-md-3">
          <label htmlFor="cuponVencimiento" className="form-label small">Hasta</label>
          <input id="cuponVencimiento" type="date" className="form-control"
            value={fechaVencimiento} onChange={(e) => setFechaVencimiento(e.target.value)} />
        </div>
        <div className="col-md-3">
          <label htmlFor="cuponLimite" className="form-label small">Límite de usos</label>
          <input id="cuponLimite" type="number" min={1} className="form-control"
            value={limiteUsos} onChange={(e) => setLimiteUsos(Number(e.target.value))} />
        </div>
      </div>

      {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}

      <div className="mt-3">
        <button type="submit" className="btn btn-rosa" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Crear cupón'}
        </button>
      </div>
    </form>
  )
}

export default FormularioCupon
