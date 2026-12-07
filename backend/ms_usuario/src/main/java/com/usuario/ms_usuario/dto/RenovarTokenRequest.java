package com.usuario.ms_usuario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RenovarTokenRequest(

        @NotBlank(message = "El refresh token es obligatorio")
        @Size(max = 256)
        String refreshToken

) {
}