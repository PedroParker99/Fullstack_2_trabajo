/*
 * DetallePedido.ts — FORMA DE UNA LÍNEA DE UN PEDIDO
 *
 * Un pedido tiene varios detalles: uno por cada producto comprado,
 * con la cantidad y el precio que tenía en ese momento.
 */
// Forma en que ms_pedido devuelve un producto de un pedido (entidad DetallePedido.java).
export interface DetallePedido {
    id: number
    pedidoId: number
    productoId: number
    cantidad: number
    precioUnitario: number
    subtotal: number
}