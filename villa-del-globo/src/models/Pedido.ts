/*
 * Pedido.ts — FORMA DE UN PEDIDO
 *
 * Estados posibles: PENDIENTE -> CONFIRMADO (pagado) -> ENVIADO -> ENTREGADO,
 * o CANCELADO (pago rechazado o cancelado por el admin).
 * Los campos con "?" son opcionales: pueden venir o no.
 */
// Forma en que ms_pedido devuelve un pedido (entidad Pedido.java).
export interface Pedido {
  id: number
  usuarioId: number
  direccionId: number
  fechaPedido: string
  estado: string
  total: number
  direccionEntrega: string
  // Cupón (opcionales: los pedidos antiguos no los traen)
  subtotal?: number // total antes del descuento
  descuento?: number // monto descontado en pesos
  codigoCupon?: string | null
}
