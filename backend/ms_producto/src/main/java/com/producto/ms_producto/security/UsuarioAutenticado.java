package com.producto.ms_producto.security;

// Los datos de quién hizo la petición, sacados del token.
// En un token de servicio, id es null y rol es SERVICIO.
public record UsuarioAutenticado(Long id, String correo, String rol) {
}
