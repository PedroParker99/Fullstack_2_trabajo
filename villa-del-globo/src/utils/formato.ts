// En Chile los precios no llevan decimales. Como un descuento puede dejar
// medio peso (ej: 15 % de $42.970 = $6.445,5), redondeo al peso más cercano.
export const formatearPrecio = (valor: number): string =>
  `$${Math.round(valor).toLocaleString('es-CL')}`
