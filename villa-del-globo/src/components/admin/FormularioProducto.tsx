/*
 * FormularioProducto.tsx — EL ADMIN AGREGA UN PRODUCTO AL CATÁLOGO
 *
 * Pide nombre, descripción, precio, stock inicial, categoría, temática e imagen.
 * Valida con validarProductoNuevo y llama a onGuardar() (de SeccionProductos),
 * que crea el producto en ms_producto y además su registro de inventario.
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { NuevoProducto } from '../../services/productoApiService'
import { validarProductoNuevo } from '../../utils/validacionesAdmin'

// Las mismas categorías que usa la tienda (deben coincidir con las de Producto.ts).
const categorias = ['Set Decoración', 'Globos', 'Manteles', 'Vasos y Vajilla', 'Piñatas', 'Accesorios']

// Imágenes que ya están en public/img. Como no tenemos subida de archivos,
// el admin elige una de estas (o pega la dirección de otra imagen).
const imagenesDisponibles = [
  '/img/Bluey.jpg', '/img/Minecraft.jpg', '/img/Barbie.jpg', '/img/Frozen.jpg', '/img/Mario.jpg',
  '/img/Merlina.jpg', '/img/Spiderman.jpg', '/img/SETTOYSTORY2.webp', '/img/SETMARIO.webp',
  '/img/SETMASHA.webp', '/img/SETMERLINA.webp', '/img/Bolsas_Minnie.webp', '/img/frozen_mantel.webp',
  '/img/spiderman_mantel.webp', '/img/minecraft_corona.webp', '/img/frozen_corona.jpg',
  '/img/spiderman_topper.webp', '/img/Villa_del_Globo_Mark.avif',
]

interface FormularioProductoProps {
  tematicas: string[] // las temáticas que ya existen, para sugerirlas
  guardando: boolean
  onGuardar: (datos: NuevoProducto) => void
}

// Formulario para que el admin agregue un producto nuevo al catálogo.
function FormularioProducto({ tematicas, guardando, onGuardar }: FormularioProductoProps) {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [precio, setPrecio] = useState(0)
  const [stock, setStock] = useState(10)
  const [categoria, setCategoria] = useState(categorias[0])
  const [tematica, setTematica] = useState('')
  const [imagenUrl, setImagenUrl] = useState(imagenesDisponibles[0])
  const [error, setError] = useState<string | null>(null)

  // Al enviar: valido; si está bien, mando los datos al padre. El stock va aparte
  // porque se guarda en el inventario, no en el producto.
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const problema = validarProductoNuevo({ nombre, precio, stock })
    if (problema) {
      setError(problema)
      return
    }
    setError(null)
    onGuardar({
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      precio,
      stock,
      categoria,
      tematica: tematica.trim() || null,
      imagenUrl,
    })
  }

  return (
    <form onSubmit={enviar} className="card border-0 shadow-sm p-4 mb-4" noValidate>
      <h5 className="fw-bold mb-3">Nuevo producto</h5>
      <div className="row g-3">
        <div className="col-md-8">
          <label htmlFor="prodNombre" className="form-label small">Nombre</label>
          <input id="prodNombre" className="form-control" placeholder="Set Globos Metalizados Frozen x5"
            value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>
        <div className="col-md-4">
          <label htmlFor="prodCategoria" className="form-label small">Categoría</label>
          <select id="prodCategoria" className="form-select" value={categoria}
            onChange={(e) => setCategoria(e.target.value)}>
            {categorias.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="col-12">
          <label htmlFor="prodDescripcion" className="form-label small">Descripción (opcional)</label>
          <textarea id="prodDescripcion" className="form-control" rows={2}
            value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
        </div>
        <div className="col-md-3">
          <label htmlFor="prodPrecio" className="form-label small">Precio ($)</label>
          <input id="prodPrecio" type="number" min={1} className="form-control"
            value={precio || ''} onChange={(e) => setPrecio(Number(e.target.value))} />
        </div>
        <div className="col-md-3">
          <label htmlFor="prodStock" className="form-label small">Stock inicial</label>
          <input id="prodStock" type="number" min={0} className="form-control"
            value={stock} onChange={(e) => setStock(Number(e.target.value))} />
        </div>
        <div className="col-md-6">
          <label htmlFor="prodTematica" className="form-label small">Temática (opcional)</label>
          {/* datalist: sugiere las temáticas que ya existen, pero deja escribir una nueva */}
          <input id="prodTematica" className="form-control" list="listaTematicas" placeholder="Frozen"
            value={tematica} onChange={(e) => setTematica(e.target.value)} />
          <datalist id="listaTematicas">
            {tematicas.map((t) => <option key={t} value={t} />)}
          </datalist>
        </div>
        <div className="col-md-9">
          <label htmlFor="prodImagen" className="form-label small">Imagen</label>
          <input id="prodImagen" className="form-control" list="listaImagenes"
            value={imagenUrl} onChange={(e) => setImagenUrl(e.target.value)} />
          <datalist id="listaImagenes">
            {imagenesDisponibles.map((i) => <option key={i} value={i} />)}
          </datalist>
        </div>
        <div className="col-md-3 d-flex align-items-end">
          {/* Vista previa de la imagen elegida */}
          <img src={imagenUrl} alt="Vista previa" width={70} height={70} className="rounded object-fit-cover border" />
        </div>
      </div>

      {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}

      <div className="mt-3">
        <button type="submit" className="btn btn-rosa" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Crear producto'}
        </button>
      </div>
    </form>
  )
}

export default FormularioProducto
