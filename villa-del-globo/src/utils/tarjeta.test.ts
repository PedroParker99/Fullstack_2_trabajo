import { describe, it, expect } from 'vitest'
import {
  formatearNumeroTarjeta,
  pasaLuhn,
  ultimos4,
  validarCvv,
  validarNumeroTarjeta,
  validarVencimiento,
} from './tarjeta'

// Fecha fija para que las pruebas den lo mismo cualquier día
const HOY = new Date(2026, 11, 2) // 2 de diciembre de 2026

describe('número de tarjeta', () => {
  it('acepta la tarjeta de prueba 4111 1111 1111 1111', () => {
    expect(pasaLuhn('4111 1111 1111 1111')).toBe(true)
    expect(validarNumeroTarjeta('4111 1111 1111 1111')).toBeNull()
  })

  it('detecta un dígito mal escrito (Luhn)', () => {
    expect(validarNumeroTarjeta('4111 1111 1111 1112')).toBe('El número de la tarjeta no es válido.')
  })

  it('pide exactamente 16 dígitos', () => {
    expect(validarNumeroTarjeta('4111 1111')).toContain('16 dígitos')
  })

  it('pone un espacio cada 4 números y saca los últimos 4', () => {
    expect(formatearNumeroTarjeta('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(ultimos4('4111 1111 1109 0000')).toBe('0000')
  })
})

describe('vencimiento y CVV', () => {
  it('acepta una tarjeta que vence más adelante', () => {
    expect(validarVencimiento('12/26', HOY)).toBeNull()
    expect(validarVencimiento('05/29', HOY)).toBeNull()
  })

  it('rechaza una tarjeta vencida o un formato malo', () => {
    expect(validarVencimiento('11/26', HOY)).toBe('La tarjeta está vencida.')
    expect(validarVencimiento('13/27', HOY)).toBe('El mes del vencimiento no es válido.')
    expect(validarVencimiento('1227', HOY)).toContain('MM/AA')
  })

  it('el CVV debe tener 3 dígitos', () => {
    expect(validarCvv('123')).toBeNull()
    expect(validarCvv('12')).not.toBeNull()
  })
})
