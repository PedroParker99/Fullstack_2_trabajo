import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Cupon } from '../../models/Cupon'
import { validarCupon } from '../../services/cuponService'
import { obtenerMensajeError } from '../../utils/errores'

interface CampoCuponProps {
  cupon: Cupon | null // cupón ya aplicado (lo guarda el Checkout)
  onAplicar: (cupon: Cupon) => void
  onQuitar: () => void
}

// Campo "Código de descuento" del checkout.
// Valida el código en ms_cupon y, si sirve, se lo entrega al Checkout.
function CampoCupon({ cupon, onAplicar, onQuitar }: CampoCuponProps) {
  const [codigo, setCodigo] = useState('')
  const [validando, setValidando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const aplicar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (!codigo.trim()) return

    setValidando(true)
    setError(null)
    try {
      onAplicar(await validarCupon(codigo))
      setCodigo('')
    } catch (e) {
      setError(obtenerMensajeError(e))
    } finally {
      setValidando(false)
    }
  }

  // Ya hay un cupón aplicado: se muestra con opción de quitarlo
  if (cupon) {
    return (
      <div className="alert alert-success d-flex justify-content-between align-items-center py-2 mb-3">
        <span className="small">
          <i className="bi bi-ticket-perforated me-2"></i>
          <strong>{cupon.codigo}</strong> · {cupon.descuento}% de descuento
        </span>
        <button type="button" className="btn btn-sm btn-link text-danger p-0" onClick={onQuitar}>
          Quitar
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={aplicar} className="mb-3">
      <label htmlFor="codigoCupon" className="form-label small fw-semibold">
        Código de descuento
      </label>
      <div className="input-group input-group-sm">
        <input
          id="codigoCupon"
          className="form-control text-uppercase"
          placeholder="Ej: BIENVENIDA10"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
        />
        <button type="submit" className="btn btn-outline-dark" disabled={validando || !codigo.trim()}>
          {validando ? 'Validando...' : 'Aplicar'}
        </button>
      </div>
      {error && <div className="small text-danger mt-1">{error}</div>}
    </form>
  )
}

export default CampoCupon
