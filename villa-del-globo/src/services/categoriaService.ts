import type { Categoria } from '../models/Categoria'
import { crearSlug } from '../utils/texto'

const categorias = [
  { id: 1, nombre: 'Bluey', imagen: '/img/Bluey.jpg' },
  { id: 2, nombre: 'Frozen', imagen: '/img/Frozen.jpg' },
  { id: 3, nombre: 'Mario Bros', imagen: '/img/Mario.jpg' },
  { id: 4, nombre: 'Merlina', imagen: '/img/Merlina.jpg' },
  { id: 5, nombre: 'Barbie', imagen: '/img/Barbie.jpg' },
  { id: 6, nombre: 'Spiderman', imagen: '/img/Spiderman.jpg' },
  { id: 7, nombre: 'Minecraft', imagen: '/img/Minecraft.jpg' },
  { id: 8, nombre: 'Toy Story', imagen: '/img/SETTOYSTORY2.webp' },
]

export const obtenerCategorias = (): Categoria[] =>
  categorias.map((categoria) => ({
    ...categoria,
    ruta: `/coleccion/${crearSlug(categoria.nombre)}`
  }))