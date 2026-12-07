/*
 * CategoriaCard.tsx — TARJETA DE UNA CATEGORÍA (PORTADA)
 *
 * Componente pequeño que recibe una categoría (nombre, imagen y ruta)
 * y la dibuja como una tarjeta con enlace. En Home se repite con .map().
 */
import { Link } from 'react-router'
import type { Categoria } from '../models/Categoria'

interface CategoriaCardProps {
  categoria: Categoria
}

function CategoriaCard({ categoria }: CategoriaCardProps) {

  // "Desestructuración": saco las 3 propiedades del objeto para escribir menos.
  const { nombre, imagen, ruta } = categoria

  return (
    <Link to={ruta} className="vdg-categoria-card">

      <div className="vdg-categoria-imagen">
        <img
          src={imagen}
          alt={nombre}
          loading="lazy"
        />

        <div className="vdg-categoria-overlay">
          <span>Ver productos</span>
          <i className="bi bi-arrow-right"></i>
        </div>
      </div>

      <div className="vdg-categoria-info">
        <h3>{nombre}</h3>
        <span>Explorar temática</span>
      </div>

    </Link>
  )
}

export default CategoriaCard