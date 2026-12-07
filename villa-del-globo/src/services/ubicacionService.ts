/*
 * ubicacionService.ts — REGIONES Y COMUNAS DE CHILE
 *
 * Lee el archivo src/data/regiones.json (16 regiones con sus comunas)
 * y ofrece funciones para llenar los <select> del formulario de dirección.
 */
import type { Region } from '../models/Region'
import datosRegiones from '../data/regiones.json'

// Vite convierte el JSON en un arreglo de JavaScript al compilar.
// Le decimos a TypeScript que cada elemento tiene la forma de Region.
const regiones: Region[] = datosRegiones

// Nombres de las 16 regiones, de norte a sur (para el primer <select>).
export const obtenerRegiones = (): string[] => regiones.map((r) => r.region)

// Comunas de una región (para el segundo <select>).
// Si la región no existe o viene vacía, devuelve una lista vacía.
export const obtenerComunas = (nombreRegion: string): string[] =>
  regiones.find((r) => r.region === nombreRegion)?.comunas ?? []

// Texto de la ubicación para mostrar una dirección.
// Si la ciudad es igual a la comuna, no la repite:
// "Providencia, Metropolitana de Santiago" en vez de "Providencia, Providencia, ...".
export const textoUbicacion = (comuna: string, ciudad: string, region: string): string =>
  (ciudad && ciudad !== comuna ? [comuna, ciudad, region] : [comuna, region]).join(', ')