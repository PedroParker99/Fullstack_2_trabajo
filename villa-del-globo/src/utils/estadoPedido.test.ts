import { describe, it, expect } from 'vitest'
import { colorEstadoPedido } from './estadoPedido'

describe('colorEstadoPedido', () => {
  it('pinta cada estado de ms_pedido con su color', () => {
    expect(colorEstadoPedido('CONFIRMADO')).toBe('bg-primary')
    expect(colorEstadoPedido('CANCELADO')).toBe('bg-danger')
  })

  it('usa gris si el estado no se conoce', () => {
    expect(colorEstadoPedido('OTRO')).toBe('bg-secondary')
  })
})
