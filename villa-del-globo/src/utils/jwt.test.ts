import { describe, it, expect } from 'vitest'
import { leerToken, tokenVencido } from './jwt'

// Arma un token de prueba con los datos indicados (la firma no importa en el navegador).
const crearToken = (datos: object): string => {
  const base64url = (texto: string) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(texto)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${base64url('{"alg":"HS256"}')}.${base64url(JSON.stringify(datos))}.firma`
}

const AHORA = Date.UTC(2026, 10, 30, 12, 0, 0) // fecha fija para las pruebas
const enSegundos = (ms: number) => Math.floor(ms / 1000)

describe('leerToken', () => {
  it('lee el correo, el id y el rol que puso ms_usuario', () => {
    const token = crearToken({ sub: 'admin@villadelglobo.cl', id: 3, rol: 'ADMIN', iat: 1, exp: 2 })
    expect(leerToken(token)).toMatchObject({ sub: 'admin@villadelglobo.cl', id: 3, rol: 'ADMIN' })
  })

  it('devuelve null si el texto no es un token', () => {
    expect(leerToken('esto-no-es-un-token')).toBeNull()
  })
})

describe('tokenVencido', () => {
  it('un token que vence en 2 horas sigue vigente', () => {
    const token = crearToken({ exp: enSegundos(AHORA + 2 * 60 * 60 * 1000) })
    expect(tokenVencido(token, AHORA)).toBe(false)
  })

  it('un token que venció hace 1 minuto está vencido', () => {
    const token = crearToken({ exp: enSegundos(AHORA - 60 * 1000) })
    expect(tokenVencido(token, AHORA)).toBe(true)
  })

  it('un token mal formado se considera vencido', () => {
    expect(tokenVencido('abc', AHORA)).toBe(true)
  })
})