/*
 * SeccionTematica.tsx — BLOQUE GRANDE DE UNA TEMÁTICA (PORTADA)
 *
 * Muestra una temática destacada (ej: Bluey, Minecraft) con imagen, texto y botón.
 * Las secciones se van alternando: una con la imagen a la izquierda
 * y la siguiente a la derecha, para que la portada no se vea repetitiva.
 */
import type { TematicaDestacada } from '../models/TematicaDestacada'
import { Link } from 'react-router'

interface SeccionTematicaProps {
  tematica: TematicaDestacada
}

function SeccionTematica({ tematica }: SeccionTematicaProps) {

  const {
    nombre,
    descripcion,
    imagen,
    ruta,
    imagenIzquierda,
    articulos
  } = tematica

  // Clases de Bootstrap "order-lg-*": cambian el orden de las columnas solo en pantallas grandes.
  const ordenImagen = imagenIzquierda
    ? 'order-md-1'
    : 'order-md-2'

  const ordenTexto = imagenIzquierda
    ? 'order-md-2'
    : 'order-md-1'

  return (
    <section className="container vdg-tematica-seccion">

      <div className="vdg-tematica-destacada">

        <div className="row g-0 align-items-center">

          {/* IMAGEN */}

          <div className={`col-md-5 ${ordenImagen}`}>

            <div className="vdg-tematica-imagen">

              <img
                src={imagen}
                alt={`Decoración de cumpleaños ${nombre}`}
                loading="lazy"
              />

            </div>

          </div>

          {/* INFORMACIÓN */}

          <div className={`col-md-7 ${ordenTexto}`}>

            <div className="vdg-tematica-contenido">

              <span className="vdg-tematica-etiqueta">
                <i className="bi bi-stars me-2"></i>
                TEMÁTICA DESTACADA
              </span>

              <h2>
                Celebra con {nombre}
              </h2>

              <p className="vdg-tematica-descripcion">
                {descripcion}
              </p>

              <h6 className="vdg-tematica-subtitulo">
                Encuentra todo para tu fiesta:
              </h6>

              <div className="vdg-tematica-articulos">

                {articulos.map((articulo) => (
                  <span
                    key={articulo}
                    className="vdg-tematica-articulo"
                  >
                    <i className="bi bi-check-circle me-2"></i>
                    {articulo}
                  </span>
                ))}

              </div>

              <Link
                to={ruta}
                className="vdg-btn-principal mt-4"
              >
                Ver todo de {nombre}
                <i className="bi bi-arrow-right ms-2"></i>
              </Link>

            </div>

          </div>

        </div>

      </div>

    </section>
  )
}

export default SeccionTematica