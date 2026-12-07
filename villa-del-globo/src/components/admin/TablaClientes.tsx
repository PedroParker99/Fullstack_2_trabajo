/*
 * TablaClientes.tsx — TABLA SIMPLE DE CLIENTES
 *
 * Recibe la lista de usuarios por props y dibuja una fila por cada uno con .map().
 * No pide datos por su cuenta: solo muestra lo que le pasan (componente "de presentación").
 */
import type {
  Usuario,
  RolUsuario,
} from '../../models/Usuario'

interface TablaClientesProps {
  usuarios: Usuario[]
}

const coloresRol: Record<RolUsuario, string> = {
  ADMIN: 'bg-dark',
  VENDEDOR: 'bg-primary',
  CLIENTE: 'bg-rosa',
}

function TablaClientes({ usuarios }: TablaClientesProps) {

  return (

    <div className="table-responsive">

      <table className="table table-hover align-middle">

        <thead className="table-light">

          <tr>
            <th>ID</th>
            <th>Usuario</th>
            <th>Correo electrónico</th>
            <th>Teléfono</th>
            <th>Rol</th>
          </tr>

        </thead>

        <tbody>

          {usuarios.map((u) => (

            <tr key={u.id}>

              <td>{u.id}</td>

              <td className="fw-semibold">
                {u.nombre} {u.apellido}
              </td>

              <td>{u.correo}</td>

              <td>{u.telefono}</td>

              <td>

                <span className={`badge ${coloresRol[u.rol]}`}>
                  {u.rol}
                </span>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

      {usuarios.length === 0 && (

        <p className="text-center text-muted py-4">
          No hay usuarios registrados.
        </p>

      )}

    </div>

  )
}

export default TablaClientes