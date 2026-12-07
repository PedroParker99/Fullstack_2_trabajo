/*
 * formato.ts — DAR FORMATO A LOS PRECIOS
 *
 * formatearPrecio(36524.5) -> "$36.525"
 * toLocaleString('es-CL') pone los puntos de miles como se usa en Chile.
 */
// En Chile los precios no llevan decimales. Como un descuento puede dejar
// medio peso (ej: 15 % de $42.970 = $6.445,5), redondeo al peso más cercano.
export const formatearPrecio = (valor: number): string =>
  `$${Math.round(valor).toLocaleString('es-CL')}`
