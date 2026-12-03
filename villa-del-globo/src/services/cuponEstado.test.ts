import { describe, it, expect } from 'vitest'
import type { Cupon } from '../models/Cupon'
import { estadoCupon } from './cuponService'

const base: Cupon = {
  id: 1, codigo: 'X', descripcion: '', descuento: 10,
  fechaInicio: '2026-01-01', fechaVencimiento: '2026-12-31',
  limiteUsos: 10, usosActuales: 0, activo: true,
}
const HOY = '2026-12-02'

describe('estadoCupon', () => {
  it('muestra el estado correcto según fechas, usos y si está activo', () => {
    expect(estadoCupon(base, HOY)).toBe('Activo')
    expect(estadoCupon({ ...base, activo: false }, HOY)).toBe('Inactivo')
    expect(estadoCupon({ ...base, fechaVencimiento: '2026-11-30' }, HOY)).toBe('Vencido')
    expect(estadoCupon({ ...base, usosActuales: 10 }, HOY)).toBe('Agotado')
    expect(estadoCupon({ ...base, fechaInicio: '2027-01-01', fechaVencimiento: '2027-12-31' }, HOY)).toBe('Programado')
  })
})
