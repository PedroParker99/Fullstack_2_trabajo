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
