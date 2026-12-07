/*
 * TematicaDestacada.ts — FORMA DE UNA TEMÁTICA DE LA PORTADA
 *
 * Datos para dibujar una SeccionTematica: nombre, descripción, imagen, ruta, color y si la imagen va a la izquierda.
 */
export interface TematicaDestacada {
  id: number
  nombre: string
  descripcion: string
  imagen: string
  ruta: string
  color: 'primary' | 'success'
  imagenIzquierda: boolean
  articulos: string[]
}