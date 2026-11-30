import { describe, it, expect } from 'vitest'
import { obtenerRegiones, obtenerComunas, textoUbicacion } from './ubicacionService'

describe('ubicacionService', () => {
  it('entrega las 16 regiones de Chile, de norte a sur', () => {
    const regiones = obtenerRegiones()
    expect(regiones).toHaveLength(16)
    expect(regiones[0]).toBe('Arica y Parinacota')
    expect(regiones[15]).toBe('Magallanes y de la Antártica Chilena')
  })

  it('entrega las comunas de una región', () => {
    const comunas = obtenerComunas('Biobío')
    expect(comunas).toHaveLength(33)
    expect(comunas).toContain('Concepción')
    expect(comunas).toContain('San Pedro de la Paz')
  })

  it('suma las 346 comunas del país', () => {
    const total = obtenerRegiones().reduce((suma, r) => suma + obtenerComunas(r).length, 0)
    expect(total).toBe(346)
  })

  it('devuelve una lista vacía si la región no existe', () => {
    expect(obtenerComunas('')).toEqual([])
    expect(obtenerComunas('Región inventada')).toEqual([])
  })

  it('no repite la ciudad cuando es igual a la comuna', () => {
    expect(textoUbicacion('Providencia', 'Providencia', 'Metropolitana de Santiago'))
      .toBe('Providencia, Metropolitana de Santiago')
    expect(textoUbicacion('Talcahuano', 'Concepción', 'Biobío'))
      .toBe('Talcahuano, Concepción, Biobío')
  })
})