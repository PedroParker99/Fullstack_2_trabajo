/*
 * Direccion.java — LA TABLA "direcciones" (db_direccion)
 *
 * Cada dirección pertenece a un usuario (usuarioId, que es el id de ms_usuario).
 * Como son bases de datos distintas, no hay llave foránea entre tablas:
 * ms_direccion le pregunta a ms_usuario si el usuario existe antes de guardar.
 * predeterminada: la dirección que se elige sola en el checkout (solo una por usuario).
 */
package com.direccion.ms_direccion.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "direcciones")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Direccion {

    // El ID ahora lo pone el servidor al crear la dirección (antes lo mandaba React).
    // Por eso ya no es obligatorio en el JSON; @Positive solo revisa si viene uno.
    @Id
    @Positive(message = "El ID de la dirección debe ser positivo")
    private Long id;

    @NotNull(message = "El ID del usuario es obligatorio")
    @Positive(message = "El ID del usuario debe ser positivo")
    @Column(nullable = false)
    private Long usuarioId;

    @NotBlank(message = "La calle es obligatoria")
    @Column(nullable = false)
    private String calle;

    @NotBlank(message = "El número es obligatorio")
    @Column(nullable = false)
    private String numero;

    private String departamento;

    @NotBlank(message = "La comuna es obligatoria")
    @Column(nullable = false)
    private String comuna;

    @NotBlank(message = "La ciudad es obligatoria")
    @Column(nullable = false)
    private String ciudad;

    @NotBlank(message = "La región es obligatoria")
    @Column(nullable = false)
    private String region;

    private String referencia;

    private Boolean predeterminada = false;
}