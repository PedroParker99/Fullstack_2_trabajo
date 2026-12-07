/*
 * Cupon.java — LA TABLA "cupones" (db_cupon)
 *
 * Una "entidad" (@Entity) es una clase que Spring/JPA convierte en una tabla:
 * cada atributo es una columna y cada objeto es una fila.
 * Lombok (@Data, @NoArgsConstructor...) escribe solo los getters, setters y constructores.
 * Las anotaciones como @NotBlank, @DecimalMin o @DecimalMax son validaciones:
 * si el JSON no las cumple, Spring responde 400 con el mensaje.
 * Campos: código, descripción, % de descuento, fechas, límite de usos,
 * usos actuales (parte en 0) y si está activo.
 */
package com.cupon.ms_cupon.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "cupones")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Cupon {

    // El ID lo pone el servidor al crear el cupón (el admin no lo escribe)
    @Id
    @Positive
    private Long id;

    @NotBlank
    @Column(nullable = false, unique = true)
    private String codigo;

    @NotBlank
    private String descripcion;

    @NotNull
    @DecimalMin("1.00")
    @DecimalMax("100.00")
    @Column(precision = 5, scale = 2)
    private BigDecimal descuento;

    @NotNull
    private LocalDate fechaInicio;

    @NotNull
    private LocalDate fechaVencimiento;

    @NotNull
    @Positive
    private Integer limiteUsos;

    @NotNull
    @Min(0)
    private Integer usosActuales = 0;

    @NotNull
    private Boolean activo = true;
}
