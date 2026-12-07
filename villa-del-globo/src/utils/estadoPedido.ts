/*
 * estadoPedido.ts — COLOR DE CADA ESTADO DE PEDIDO
 *
 * PENDIENTE, CONFIRMADO, ENVIADO, ENTREGADO, CANCELADO: cada uno con su color.
 * Se usa en el perfil, el dashboard y las tablas del admin.
 */
// Color de la etiqueta (badge de Bootstrap) según el estado del pedido.
// Antes este mismo objeto estaba copiado en 4 archivos y cada uno tenía
// estados distintos, así que lo dejé en un solo lugar para que todos usen el mismo.
// Son los estados que acepta ms_pedido (CONFIRMADO aparece después de pagar).
const COLOR_ESTADO: Record<string, string> = {
  PENDIENTE: 'bg-warning text-dark',
  CONFIRMADO: 'bg-primary',
  EN_PREPARACION: 'bg-primary',
  ENVIADO: 'bg-info text-dark',
  ENTREGADO: 'bg-success',
  CANCELADO: 'bg-danger',
}

// Si llega un estado que no conozco, uso gris para que igual se vea algo
export const colorEstadoPedido = (estado: string): string => COLOR_ESTADO[estado] ?? 'bg-secondary'
