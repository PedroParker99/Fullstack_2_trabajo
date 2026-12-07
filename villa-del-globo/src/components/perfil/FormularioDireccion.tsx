/*
 * FormularioDireccion.tsx — AGREGAR O EDITAR UNA DIRECCIÓN
 *
 * Lo usan el Perfil y el FormularioPedido del admin.
 * Las regiones y comunas salen del archivo src/data/regiones.json
 * (a través de ubicacionService): primero eliges la región y el segundo
 * <select> se llena con las comunas de esa región.
 * "inicial" son los datos con los que parte (vacíos para una nueva,
 * o los de la dirección cuando se está editando).
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { DatosDireccion } from '../../services/direccionService'
import { obtenerRegiones, obtenerComunas } from '../../services/ubicacionService'

interface FormularioDireccionProps {
  inicial: DatosDireccion
  guardando: boolean
  onGuardar: (datos: DatosDireccion) => void
  onCancelar: () => void
}

// Las regiones no cambian mientras la app está abierta: se calculan una sola vez.
const REGIONES = obtenerRegiones()

// Formulario reutilizable: sirve para agregar y para editar una dirección.
function FormularioDireccion({ inicial, guardando, onGuardar, onCancelar }: FormularioDireccionProps) {
  const [datos, setDatos] = useState<DatosDireccion>(inicial)

  // Valor derivado: las comunas dependen de la región elegida.
  // No va en un useState aparte porque se puede calcular desde `datos`.
  const comunas = obtenerComunas(datos.region)

  const cambiar = (campo: keyof DatosDireccion, valor: string) => {
    setDatos((actual) => ({ ...actual, [campo]: valor }))
  }

  // Al cambiar de región, la comuna anterior ya no sirve: se limpia.
  const cambiarRegion = (region: string) => {
    setDatos((actual) => ({ ...actual, region, comuna: '', ciudad: '' }))
  }

  // ms_direccion exige `ciudad`. Como el usuario elige comuna,
  // la ciudad se completa sola con el mismo nombre.
  const cambiarComuna = (comuna: string) => {
    setDatos((actual) => ({ ...actual, comuna, ciudad: comuna }))
  }

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    onGuardar(datos)
  }

  const campo = (id: keyof DatosDireccion, etiqueta: string, columnas: string, obligatorio = true) => (
    <div className={columnas}>
      <label htmlFor={`dir-${id}`} className="form-label small">{etiqueta}</label>
      <input
        id={`dir-${id}`}
        className="form-control form-control-sm"
        required={obligatorio}
        value={datos[id] ?? ''}
        onChange={(e) => cambiar(id, e.target.value)}
      />
    </div>
  )

  return (
    <form onSubmit={enviar} className="row g-2 border rounded-4 p-3 mb-3">
      {/* 1. Región: lista fija leída desde regiones.json */}
      <div className="col-md-6">
        <label htmlFor="dir-region" className="form-label small">Región</label>
        <select
          id="dir-region"
          className="form-select form-select-sm"
          required
          value={datos.region}
          onChange={(e) => cambiarRegion(e.target.value)}
        >
          <option value="">Selecciona una región</option>
          {REGIONES.map((region) => (
            <option key={region} value={region}>{region}</option>
          ))}
        </select>
      </div>

      {/* 2. Comuna: depende de la región; desactivada hasta elegir una */}
      <div className="col-md-6">
        <label htmlFor="dir-comuna" className="form-label small">Comuna</label>
        <select
          id="dir-comuna"
          className="form-select form-select-sm"
          required
          disabled={comunas.length === 0}
          value={datos.comuna}
          onChange={(e) => cambiarComuna(e.target.value)}
        >
          <option value="">
            {comunas.length === 0 ? 'Primero elige una región' : 'Selecciona una comuna'}
          </option>
          {comunas.map((comuna) => (
            <option key={comuna} value={comuna}>{comuna}</option>
          ))}
        </select>
      </div>

      {/* 3. Lo que escribe el usuario */}
      {campo('calle', 'Calle', 'col-md-8')}
      {campo('numero', 'Número', 'col-md-4')}
      {campo('departamento', 'Departamento o casa (opcional)', 'col-md-6', false)}
      {campo('referencia', 'Referencia (opcional)', 'col-md-6', false)}

      <div className="col-12 d-flex gap-2 mt-2">
        <button type="submit" className="btn btn-rosa btn-sm" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar dirección'}
        </button>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

export default FormularioDireccion