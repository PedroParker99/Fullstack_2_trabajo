/*
 * validaciones.ts — REGLAS DE LOS FORMULARIOS DE LA TIENDA
 *
 * Las mismas reglas que tiene el backend (en Usuario.java), pero revisadas antes
 * en el navegador para mostrar el error al tiro sin esperar al servidor.
 * Ojo: el backend igual vuelve a validar, porque el navegador se puede "saltar".
 */
// Reglas de validación de formularios.
// Devuelven el mensaje de error, o null si todo está bien.

// Misma regla que @Size(min = 8) en Usuario.java (ms_usuario).
export const LARGO_MINIMO_CONTRASENA = 8

export const validarContrasena = (contrasena: string, confirmacion: string): string | null => {
  if (contrasena.length < LARGO_MINIMO_CONTRASENA) {
    return `La contraseña debe tener al menos ${LARGO_MINIMO_CONTRASENA} caracteres.`
  }
  if (!/[A-Za-z]/.test(contrasena) || !/[0-9]/.test(contrasena)) {
    return 'La contraseña debe tener letras y números.'
  }
  if (contrasena !== confirmacion) {
    return 'Las contraseñas no coinciden.'
  }
  return null
}

// Misma regla que @Pattern en Usuario.java: 9 dígitos, sin +56.
export const validarTelefono = (telefono: string): string | null =>
  /^[0-9]{9}$/.test(telefono) ? null : 'El teléfono debe tener 9 dígitos, sin espacios ni +56.'