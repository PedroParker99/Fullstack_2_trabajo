import { describe, it, expect } from 'vitest'
import { validarCuponNuevo, validarProductoNuevo } from './validacionesAdmin'

const cuponBueno = {
  codigo: 'NAVIDAD15',
  descuento: 15,
  fechaInicio: '2026-12-01',
  fechaVencimiento: '2026-12-31',
  limiteUsos: 50,
}

describe('validarCuponNuevo', () => {
  it('acepta un cupón bien escrito', () => {
    expect(validarCuponNuevo(cuponBueno)).toBeNull()
  })

  it('rechaza un código con espacios o muy corto', () => {
    expect(validarCuponNuevo({ ...cuponBueno, codigo: 'NA VIDAD' })).toContain('código')
    expect(validarCuponNuevo({ ...cuponBueno, codigo: 'AB' })).toContain('código')
  })

  it('el descuento va de 1 a 100 %', () => {
    expect(validarCuponNuevo({ ...cuponBueno, descuento: 0 })).toContain('descuento')
    expect(validarCuponNuevo({ ...cuponBueno, descuento: 150 })).toContain('descuento')
  })

  it('no deja que venza antes de empezar', () => {
    expect(validarCuponNuevo({ ...cuponBueno, fechaVencimiento: '2026-11-30' }))
      .toBe('El vencimiento no puede ser antes del inicio.')
  })
})

describe('validarProductoNuevo', () => {
  it('acepta un producto bien escrito', () => {
    expect(validarProductoNuevo({ nombre: 'Globo corazón', precio: 1990, stock: 20 })).toBeNull()
  })

  it('rechaza precio 0 o stock negativo', () => {
    expect(validarProductoNuevo({ nombre: 'Globo', precio: 0, stock: 5 })).toContain('precio')
    expect(validarProductoNuevo({ nombre: 'Globo', precio: 990, stock: -1 })).toContain('stock')
  })
})
