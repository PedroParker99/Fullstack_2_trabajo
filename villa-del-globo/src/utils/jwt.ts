/*
 * jwt.ts — LEER EL TOKEN JWT EN EL NAVEGADOR
 *
 * El token lo crea ms_usuario al hacer login. Aquí solo lo LEEMOS para saber
 * cuándo vence (exp) y no seguir usando un token que ya no sirve.
 * El frontend NO puede comprobar si el token es auténtico: eso lo hace el backend
 * con la clave secreta (en JwtService.java).
 */
// Lectura de un token JWT en el navegador.
// Un JWT tiene 3 partes separadas por puntos: encabezado.datos.firma
// La parte de "datos" es JSON en Base64URL: se puede LEER sin la clave secreta.
// (Lo que no se puede es MODIFICARLA: eso lo verifica el backend con la firma.)

// Datos que ms_usuario pone en el token (JwtService.java).
export interface DatosToken {
  sub: string // correo
  id: number
  rol: string
  iat: number // emitido en (segundos desde 1970)
  exp: number // vence en (segundos desde 1970)
}

export const leerToken = (token: string): DatosToken | null => {
  try {
    const datos = token.split('.')[1]
    // Base64URL usa "-" y "_" en vez de "+" y "/".
    const base64 = datos.replace(/-/g, '+').replace(/_/g, '/')
    // atob decodifica Base64; este paso extra respeta tildes y ñ (UTF-8).
    const bytes = Uint8Array.from(atob(base64), (letra) => letra.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)) as DatosToken
  } catch {
    return null
  }
}

// true si el token está mal formado o ya pasó su fecha de vencimiento.
// `ahora` es un parámetro para poder probarlo con una fecha fija.
export const tokenVencido = (token: string, ahora: number = Date.now()): boolean => {
  const datos = leerToken(token)
  return !datos || typeof datos.exp !== 'number' || datos.exp * 1000 <= ahora
}