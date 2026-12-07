/*
 * validacionesAdmin.ts — REGLAS DE LOS FORMULARIOS DEL ADMIN
 *
 * validarCuponNuevo: código, descuento entre 1 y 100, fechas en orden y usos > 0.
 * validarProductoNuevo: nombre, precio mayor a 0 y stock no negativo.
 */
// Validaciones de los formularios del panel admin.
// Igual que en validaciones.ts: devuelven el mensaje de error, o null si está todo bien.
// El backend vuelve a validar, pero así el admin ve el error altiro.

export interface DatosCuponFormulario {
  codigo: string
  descuento: number
  fechaInicio: string // AAAA-MM-DD
  fechaVencimiento: string // AAAA-MM-DD
  limiteUsos: number
}

export const validarCuponNuevo = (c: DatosCuponFormulario): string | null => {
  if (!/^[A-Za-z0-9]{3,20}$/.test(c.codigo.trim())) {
    return 'El código debe tener entre 3 y 20 letras o números, sin espacios.'
  }
  if (!(c.descuento >= 1 && c.descuento <= 100)) return 'El descuento debe estar entre 1 y 100 %.'
  if (!c.fechaInicio || !c.fechaVencimiento) return 'Indica las fechas de inicio y de vencimiento.'
  // Las fechas AAAA-MM-DD se pueden comparar como texto
  if (c.fechaVencimiento < c.fechaInicio) return 'El vencimiento no puede ser antes del inicio.'
  if (!Number.isInteger(c.limiteUsos) || c.limiteUsos < 1) return 'El límite de usos debe ser 1 o más.'
  return null
}

export interface DatosProductoFormulario {
  nombre: string
  precio: number
  stock: number
}

export const validarProductoNuevo = (p: DatosProductoFormulario): string | null => {
  if (p.nombre.trim().length < 3) return 'El nombre debe tener al menos 3 caracteres.'
  if (!Number.isInteger(p.precio) || p.precio <= 0) return 'El precio debe ser un número entero mayor que 0.'
  if (!Number.isInteger(p.stock) || p.stock < 0) return 'El stock no puede ser negativo.'
  return null
}
