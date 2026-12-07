/*
 * Categoria.ts — FORMA DE UNA CATEGORÍA DE LA PORTADA
 *
 * Un "model" o interfaz es como un molde: dice qué datos tiene un objeto y de qué tipo.
 * No tiene lógica, solo sirve para que TypeScript nos avise si escribimos mal algo.
 */
export interface Categoria {
  id: number
  nombre: string
  imagen: string
  ruta: string
}