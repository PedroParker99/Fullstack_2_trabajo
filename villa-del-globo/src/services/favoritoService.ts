/*
 * favoritoService.ts — GUARDAR LOS FAVORITOS EN EL NAVEGADOR
 *
 * Los favoritos no van al backend: se guardan en localStorage como una lista de ids.
 * Cada usuario tiene su propia "clave", así los favoritos de una cuenta
 * no se mezclan con los de otra en el mismo computador.
 * Cuando cambian, se dispara un evento (EVENTO_FAVORITOS) para avisar a toda la app.
 */
const CLAVE_FAVORITOS = 'villa-del-globo-favoritos'

// Nombre del evento propio que se lanza al cambiar los favoritos.
export const EVENTO_FAVORITOS = 'favoritos-actualizados'

// Clave independiente para cada usuario
const obtenerClave = (usuarioId: number | null): string =>
  `${CLAVE_FAVORITOS}-${usuarioId ?? 'invitado'}`

// Recuperar favoritos guardados
export function obtenerFavoritos(usuarioId: number | null): number[] {
  try {
    const datos = localStorage.getItem(obtenerClave(usuarioId))
    const favoritos = datos ? JSON.parse(datos) : []

    return Array.isArray(favoritos)
      ? favoritos.filter(
          (id): id is number =>
            Number.isInteger(id) && id > 0
        )
      : []
  } catch {
    return []
  }
}

// Guardar favoritos
export function guardarFavoritos(
  usuarioId: number | null,
  favoritos: number[]
): void {
  localStorage.setItem(
    obtenerClave(usuarioId),
    JSON.stringify(favoritos)
  )

  window.dispatchEvent(new Event(EVENTO_FAVORITOS))
}

// Agregar o quitar un producto
export function alternarFavorito(
  usuarioId: number | null,
  productoId: number
): number[] {

  const favoritos = obtenerFavoritos(usuarioId)

  const actualizados = favoritos.includes(productoId)
    ? favoritos.filter((id) => id !== productoId)
    : [...favoritos, productoId]

  guardarFavoritos(usuarioId, actualizados)

  return actualizados
}