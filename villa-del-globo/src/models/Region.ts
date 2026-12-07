/*
 * Region.ts — FORMA DE UNA REGIÓN DE CHILE (ARCHIVO regiones.json)
 */
// Forma de cada elemento de src/data/regiones.json:
// una región de Chile con la lista de sus comunas.
export interface Region {
  region: string
  comunas: string[]
}