/*
 * LoginResponse.java — LO QUE SE RESPONDE AL HACER LOGIN: { token, usuario }
 */
package com.usuario.ms_usuario.dto;

import com.usuario.ms_usuario.model.Usuario;

public record LoginResponse(
        String token,
        Usuario usuario,
        String refreshToken
) {
}