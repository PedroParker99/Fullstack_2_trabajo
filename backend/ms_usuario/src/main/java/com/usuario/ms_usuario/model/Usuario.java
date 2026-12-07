/*
 * Usuario.java — LA TABLA "usuarios" (db_usuario)
 *
 * Nombre, apellido, correo (único), teléfono (9 dígitos), rol y contraseña.
 * La contraseña se guarda como HASH BCrypt (ej: $2a$10$...), nunca en texto normal.
 * @JsonProperty(access = WRITE_ONLY): la contraseña se puede RECIBIR en el JSON,
 * pero nunca se DEVUELVE en las respuestas (así no se filtra).
 */
package com.usuario.ms_usuario.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "usuarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Usuario {

    // El ID ahora lo pone el servidor al registrar (antes lo mandaba React).
    // Por eso ya no es obligatorio en el JSON; @Positive solo revisa si viene uno.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Positive(message = "El ID debe ser mayor que cero")
    private Long id;

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "El apellido es obligatorio")
    private String apellido;

    @Email(message = "El correo debe ser válido")
    @NotBlank(message = "El correo es obligatorio")
    @Column(unique = true)
    private String correo;

    @NotBlank(message = "El teléfono es obligatorio")
    @Pattern(regexp = "^[0-9]{9}$", message = "El teléfono debe contener exactamente 9 dígitos")
    private String telefono;

    // El rol tampoco se pide al registrarse: el servidor siempre pone CLIENTE.
    private String rol;
    // WRITE_ONLY: se puede ENVIAR en el JSON (registro), pero la API
    // nunca la DEVUELVE en las respuestas (GET, login, etc.).
    // No lleva @NotBlank porque al EDITAR un usuario no se envía;
    // el service la exige solo al crear.
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
    private String contrasena;
}