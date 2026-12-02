import { describe, it, expect } from 'vitest'
import { calcularDescuento } from './cuponService'

describe('calcularDescuento', () => {
  it('calcula el porcentaje del total', () => {
    expect(calcularDescuento(20000, 10)).toBe(2000)
    expect(calcularDescuento(15990, 15)).toBe(2398.5)
  })

  it('un 100 % descuenta todo y un 0 % nada', () => {
    expect(calcularDescuento(9990, 100)).toBe(9990)
    expect(calcularDescuento(9990, 0)).toBe(0)
  })
})
