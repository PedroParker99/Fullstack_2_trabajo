import { describe, it, expect } from 'vitest'
import { validarContrasena, validarTelefono } from './validaciones'

describe('validarContrasena', () => {
  it('acepta una contraseña válida que coincide con su confirmación', () => {
    expect(validarContrasena('Clave1234', 'Clave1234')).toBeNull()
  })

  it('rechaza una contraseña de menos de 8 caracteres', () => {
    expect(validarContrasena('Abc12', 'Abc12')).toContain('al menos 8')
  })

  it('rechaza una contraseña sin números o sin letras', () => {
    expect(validarContrasena('SoloLetras', 'SoloLetras')).toContain('letras y números')
    expect(validarContrasena('12345678', '12345678')).toContain('letras y números')
  })

  it('rechaza cuando la confirmación no coincide', () => {
    expect(validarContrasena('Clave1234', 'Clave12345')).toBe('Las contraseñas no coinciden.')
  })
})

describe('validarTelefono', () => {
  it('acepta 9 dígitos y rechaza otros formatos', () => {
    expect(validarTelefono('912345678')).toBeNull()
    expect(validarTelefono('12345')).not.toBeNull()
    expect(validarTelefono('+56912345678')).not.toBeNull()
  })
})