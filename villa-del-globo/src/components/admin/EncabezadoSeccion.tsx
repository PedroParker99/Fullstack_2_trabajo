/*
 * EncabezadoSeccion.tsx — TÍTULO + BOTÓN "CREAR" DE CADA SECCIÓN DEL ADMIN
 *
 * Componente reutilizable: lo usan Pedidos, Productos, Clientes y Descuentos.
 * El botón cambia su texto según si el formulario está abierto o cerrado
 * (por ejemplo "Nuevo cupón" / "Cerrar formulario").
 */
interface EncabezadoSeccionProps {
  titulo: string
  descripcion: string
  textoBoton: string // ej: "Nuevo producto"
  formularioAbierto: boolean
  onAlternar: () => void // abre o cierra el formulario
}

// El título de cada sección del admin con su botón para crear.
// Lo saqué a un componente porque las 4 secciones (Pedidos, Productos,
// Clientes y Descuentos) tenían el mismo encabezado.
function EncabezadoSeccion({ titulo, descripcion, textoBoton, formularioAbierto, onAlternar }: EncabezadoSeccionProps) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
      <div>
        <h1 className="fw-bold mb-1">{titulo}</h1>
        <p className="text-muted mb-0">{descripcion}</p>
      </div>
      <button
        type="button"
        className={formularioAbierto ? 'btn btn-outline-secondary' : 'btn btn-rosa'}
        onClick={onAlternar}
      >
        <i className={`bi ${formularioAbierto ? 'bi-x-lg' : 'bi-plus-lg'} me-2`}></i>
        {formularioAbierto ? 'Cerrar formulario' : textoBoton}
      </button>
    </div>
  )
}

export default EncabezadoSeccion
