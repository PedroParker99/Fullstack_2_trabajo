/*
 * UsuarioAutenticado.java — QUIÉN HIZO LA PETICIÓN
 *
 * Es un "record" (una clase cortita solo para guardar datos) con el id, el correo
 * y el rol que venían dentro del token. JwtFiltro lo crea y los controllers
 * lo usan para saber, por ejemplo, si estás viendo TUS datos o los de otra persona.
 */
package com.direccion.ms_direccion.security;

// Los datos de quién hizo la petición, sacados del token.
// En un token de servicio, id es null y rol es SERVICIO.
public record UsuarioAutenticado(Long id, String correo, String rol) {
}
