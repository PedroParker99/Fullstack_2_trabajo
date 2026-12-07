/*
 * tarjeta.ts — VALIDACIONES DE LA TARJETA (PAGO SIMULADO)
 *
 * Funciones para revisar número (Luhn), vencimiento (MM/AA) y CVV (3 o 4 dígitos),
 * más un par de ayudas para dar formato al número mientras se escribe.
 * Tienen tests en tarjeta.test.ts.
 */
// Validaciones de la tarjeta para el pago simulado.
// Ninguna de estas funciones guarda ni envía la tarjeta: solo revisan
// que lo que escribió la persona tenga sentido antes de "pagar".

// Saca los espacios y guiones: "4111 1111-1111 1111" → "4111111111111111"
export const limpiarNumero = (numero: string): string => numero.replace(/[\s-]/g, '')

// Pone un espacio cada 4 números mientras se escribe, como en la tarjeta física.
export const formatearNumeroTarjeta = (numero: string): string =>
  limpiarNumero(numero).replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')

// Algoritmo de Luhn: la fórmula que usan los bancos para detectar
// números de tarjeta mal escritos (por ejemplo, si te equivocas en un dígito).
// Se recorre el número de derecha a izquierda y uno por medio se multiplica por 2.
export const pasaLuhn = (numero: string): boolean => {
  let suma = 0
  const digitos = limpiarNumero(numero).split('').reverse()

  digitos.forEach((caracter, posicion) => {
    let digito = Number(caracter)
    if (posicion % 2 === 1) {
      digito *= 2
      if (digito > 9) digito -= 9
    }
    suma += digito
  })

  return suma % 10 === 0
}

export const validarNumeroTarjeta = (numero: string): string | null => {
  const limpio = limpiarNumero(numero)
  if (!/^\d{16}$/.test(limpio)) return 'El número de la tarjeta debe tener 16 dígitos.'
  if (!pasaLuhn(limpio)) return 'El número de la tarjeta no es válido.'
  return null
}

// Vencimiento en formato MM/AA. La tarjeta sirve hasta el último día de ese mes.
// `hoy` es un parámetro para poder probarlo con una fecha fija en los tests.
export const validarVencimiento = (vencimiento: string, hoy: Date = new Date()): string | null => {
  const partes = /^(\d{2})\/(\d{2})$/.exec(vencimiento.trim())
  if (!partes) return 'El vencimiento debe tener el formato MM/AA.'

  const mes = Number(partes[1])
  const anio = 2000 + Number(partes[2])
  if (mes < 1 || mes > 12) return 'El mes del vencimiento no es válido.'

  // new Date(anio, mes, 1) es el primer día del mes SIGUIENTE (los meses parten en 0)
  const finDeVigencia = new Date(anio, mes, 1)
  if (finDeVigencia <= hoy) return 'La tarjeta está vencida.'
  return null
}

export const validarCvv = (cvv: string): string | null =>
  /^\d{3}$/.test(cvv) ? null : 'El código de seguridad (CVV) debe tener 3 dígitos.'

// Lo único de la tarjeta que se manda al backend.
export const ultimos4 = (numero: string): string => limpiarNumero(numero).slice(-4)
