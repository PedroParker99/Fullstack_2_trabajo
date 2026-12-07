/*
 * adminService.ts — OPCIONES DEL MENÚ LATERAL DEL ADMIN
 *
 * Cada opción tiene un id (el que usa AdminPanel para saber qué mostrar),
 * el texto y el ícono de Bootstrap Icons.
 * Para agregar una sección nueva al admin: se agrega aquí y en AdminPanel.
 */
import type { ItemMenu } from '../models/ItemMenu'
import type { RolUsuario } from '../models/Usuario'

const itemsAdmin: ItemMenu[] = [
  {
    id: 'dashboard',
    etiqueta: 'Dashboard',
    icono: 'bi-speedometer2',
  },
  {
    id: 'pedidos',
    etiqueta: 'Pedidos',
    icono: 'bi-box-seam',
  },
  {
    id: 'productos',
    etiqueta: 'Productos',
    icono: 'bi-bag',
  },
  {
    id: 'clientes',
    etiqueta: 'Usuarios',
    icono: 'bi-people',
  },
  {
    id: 'descuentos',
    etiqueta: 'Descuentos',
    icono: 'bi-tag',
  },
  {
    id: 'informes',
    etiqueta: 'Informes',
    icono: 'bi-bar-chart',
  },
]

export const obtenerItemsAdmin = (
  rol: RolUsuario = 'ADMIN'
): ItemMenu[] => {

  if (rol === 'ADMIN') {
    return itemsAdmin
  }

  if (rol === 'VENDEDOR') {

    return itemsAdmin.filter(
      (item) =>
        item.id === 'productos' ||
        item.id === 'pedidos'
    )

  }

  return []
}