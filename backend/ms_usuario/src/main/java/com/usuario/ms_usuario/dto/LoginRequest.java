/*
 * LoginRequest.java — LO QUE LLEGA AL HACER LOGIN: { correo, contrasena }
 */
package com.usuario.ms_usuario.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

// DTO = Data Transfer Object: solo los datos que viajan en el login,
// sin usar la entidad Usuario completa.
public record LoginRequest(

        @NotBlank(message = "El correo es obligatorio")
        @Email(message = "El correo debe ser válido")
        String correo,

        @NotBlank(message = "La contraseña es obligatoria")
        String contrasena
) {
}