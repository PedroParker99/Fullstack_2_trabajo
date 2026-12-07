/*
 * LoginResponse.java — LO QUE SE RESPONDE AL HACER LOGIN: { token, usuario }
 */
package com.usuario.ms_usuario.dto;

import com.usuario.ms_usuario.model.Usuario;

// Lo que devuelve POST /api/usuarios/login:
// el token para las siguientes peticiones y los datos del usuario para mostrar en React.
public record LoginResponse(
        String token,
        Usuario usuario
) {
}