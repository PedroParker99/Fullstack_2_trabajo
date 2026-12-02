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
