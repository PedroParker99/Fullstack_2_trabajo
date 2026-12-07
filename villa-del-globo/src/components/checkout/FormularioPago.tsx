/*
 * FormularioPago.tsx — FORMULARIO DE TARJETA (PAGO SIMULADO)
 *
 * No es un pago real: es una simulación para la evaluación.
 * Reglas que conviene recordar para el examen:
 *   - El número se revisa con el algoritmo de Luhn (utils/tarjeta.ts).
 *   - Al backend SOLO se mandan el titular y los últimos 4 dígitos.
 *   - Si la tarjeta termina en 0000, ms_pedido la RECHAZA (pedido CANCELADO).
 *   - Si no, el pago se APRUEBA y el pedido queda CONFIRMADO.
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Pedido } from '../../models/Pedido'
import type { DatosPago } from '../../services/pedidoService'
import { formatearPrecio } from '../../utils/formato'
import {
  formatearNumeroTarjeta,
  ultimos4,
  validarCvv,
  validarNumeroTarjeta,
  validarVencimiento,
} from '../../utils/tarjeta'

interface FormularioPagoProps {
  pedido: Pedido // el pedido que se acaba de crear y que hay que pagar
  procesando: boolean
  error: string | null // error que viene del backend (lo maneja el Checkout)
  onPagar: (datos: DatosPago) => void
}

// Formulario de tarjeta para el pago SIMULADO.
// Los datos de la tarjeta se quedan solo en este componente:
// al backend le mando únicamente el titular y los últimos 4 dígitos.
function FormularioPago({ pedido, procesando, error, onPagar }: FormularioPagoProps) {
  const [titular, setTitular] = useState('')
  const [numero, setNumero] = useState('')
  const [vencimiento, setVencimiento] = useState('')
  const [cvv, setCvv] = useState('')
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null)

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()

    // Reviso todo antes de "pagar". El ?? hace que se muestre el primer error que aparezca.
    const problema =
      (titular.trim() ? null : 'Escribe el nombre que aparece en la tarjeta.') ??
      validarNumeroTarjeta(numero) ??
      validarVencimiento(vencimiento) ??
      validarCvv(cvv)

    if (problema) {
      setErrorFormulario(problema)
      return
    }

    setErrorFormulario(null)
    onPagar({ titular: titular.trim(), ultimos4: ultimos4(numero) })
  }

  // Si escriben "1227" lo dejo como "12/27" solito, para que sea más cómodo
  const cambiarVencimiento = (valor: string) => {
    const soloNumeros = valor.replace(/\D/g, '').slice(0, 4)
    setVencimiento(soloNumeros.length > 2 ? `${soloNumeros.slice(0, 2)}/${soloNumeros.slice(2)}` : soloNumeros)
  }

  const mensaje = errorFormulario ?? error

  return (
    <main className="container py-5">
      <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 mx-auto" style={{ maxWidth: '560px' }}>
        <span className="text-rosa small fw-bold text-uppercase">Pedido #{pedido.id}</span>
        <h1 className="fw-bold mt-2 mb-1">Pago</h1>
        <p className="text-muted">
          Total a pagar: <strong className="text-dark">{formatearPrecio(pedido.total)}</strong>
        </p>

        {/* Aviso para que nadie piense que es un cobro de verdad */}
        <div className="alert alert-info small">
          <i className="bi bi-info-circle me-2"></i>
          Este es un <strong>pago simulado</strong>: no se hace ningún cobro real.
          <br />
          Aprobada: <code className="text-nowrap">4111 1111 1111 1111</code> · Rechazada:{' '}
          <code className="text-nowrap">4111 1111 1109 0000</code>
        </div>

        <form onSubmit={enviar} noValidate>
          <div className="row g-3">
            <div className="col-12">
              <label htmlFor="titular" className="form-label">Nombre del titular</label>
              <input
                id="titular"
                className="form-control"
                autoComplete="cc-name"
                value={titular}
                onChange={(e) => setTitular(e.target.value)}
              />
            </div>

            <div className="col-12">
              <label htmlFor="numeroTarjeta" className="form-label">Número de tarjeta</label>
              <input
                id="numeroTarjeta"
                className="form-control"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="0000 0000 0000 0000"
                value={numero}
                onChange={(e) => setNumero(formatearNumeroTarjeta(e.target.value))}
              />
            </div>

            <div className="col-6">
              <label htmlFor="vencimiento" className="form-label">Vencimiento</label>
              <input
                id="vencimiento"
                className="form-control"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM/AA"
                value={vencimiento}
                onChange={(e) => cambiarVencimiento(e.target.value)}
              />
            </div>

            <div className="col-6">
              <label htmlFor="cvv" className="form-label">CVV</label>
              <input
                id="cvv"
                type="password"
                className="form-control"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="123"
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
              />
            </div>
          </div>

          {mensaje && (
            <div className="alert alert-danger mt-3 mb-0" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {mensaje}
            </div>
          )}

          <button type="submit" className="btn btn-rosa w-100 mt-4" disabled={procesando}>
            {procesando ? 'Procesando pago...' : `Pagar ${formatearPrecio(pedido.total)}`}
          </button>
        </form>
      </div>
    </main>
  )
}

export default FormularioPago
