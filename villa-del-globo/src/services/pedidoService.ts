/*
 * pedidoService.ts — PETICIONES A ms_pedido (PUERTO 8083)
 *
 * Aquí están todas las llamadas relacionadas con pedidos:
 * listar, crear (desde el carrito), pagar (simulado), ver detalles y cambiar estado.
 * Recordatorio: ms_pedido a su vez habla con ms_producto (stock),
 * ms_cupon (descuentos) y ms_direccion (validar la dirección).
 */
import type { DetallePedido } from '../models/DetallePedido'
import type { ItemCarrito } from '../models/ItemCarrito'
import type { Pedido } from '../models/Pedido'
import { apiPedidos } from './api'

// GET http://localhost:8083/api/pedidos
export const obtenerPedidos = async (): Promise<Pedido[]> => {
  const respuesta = await apiPedidos.get<Pedido[]>('/pedidos')
  return respuesta.data
}

// GET http://localhost:8083/api/pedidos/usuario/{usuarioId}
export const obtenerPedidosUsuario = async (usuarioId: number): Promise<Pedido[]> => {
  const respuesta = await apiPedidos.get<Pedido[]>(`/pedidos/usuario/${usuarioId}`)
  return respuesta.data
}

// POST http://localhost:8083/api/pedidos
// Convierte el carrito al formato que espera ms_pedido.
// Si viene un código de cupón, ms_pedido lo valida en ms_cupon,
// aplica el descuento y descuenta un uso del cupón.
export const crearPedido = async (
  usuarioId: number,
  direccionId: number,
  items: ItemCarrito[],
  codigoCupon?: string
): Promise<Pedido> => {
  // Armo el cuerpo (body) de la petición: el usuario, la dirección,
  // el cupón (si hay) y los productos con su cantidad.
  const solicitud = {
    pedido: { usuarioId, direccionId, codigoCupon: codigoCupon ?? null },
    detalles: items.map((item) => ({
      productoId: item.producto.id,
      cantidad: item.cantidad,
    })),
  }

  const respuesta = await apiPedidos.post<Pedido>('/pedidos', solicitud)
  return respuesta.data
}

// Lo que se manda al pagar. Solo el titular y los últimos 4 dígitos,
// nunca la tarjeta completa (así lo hacen las tiendas de verdad).
export interface DatosPago {
  titular: string
  ultimos4: string
}

// POST http://localhost:8083/api/pedidos/{id}/pago
// Pago simulado: ms_pedido responde el pedido con estado CONFIRMADO (aprobado)
// o CANCELADO (rechazado; en ese caso el stock y el cupón se devuelven solos).
export const pagarPedido = async (pedidoId: number, datos: DatosPago): Promise<Pedido> => {
  const respuesta = await apiPedidos.post<Pedido>(`/pedidos/${pedidoId}/pago`, datos)
  return respuesta.data
}

// GET http://localhost:8083/api/pedidos/{id}/detalles
export const obtenerDetallesPedido = async (pedidoId: number): Promise<DetallePedido[]> => {
  const respuesta = await apiPedidos.get<DetallePedido[]>(`/pedidos/${pedidoId}/detalles`)
  return respuesta.data
}

// PATCH http://localhost:8083/api/pedidos/{id}/estado
// Al cancelar, ms_pedido le devuelve el stock a ms_producto.
export const cambiarEstadoPedido = async (pedidoId: number, estado: string): Promise<Pedido> => {
  const respuesta = await apiPedidos.patch<Pedido>(`/pedidos/${pedidoId}/estado`, { estado })
  return respuesta.data
}

// DELETE /api/pedidos/{id} (solo ADMIN)
export const eliminarPedido = async (
  id: number
): Promise<void> => {
  await apiPedidos.delete(`/pedidos/${id}`)
}