/*
 * Inventario.java — LA TABLA "inventarios" (db_producto)
 *
 * Un registro por producto (productoId) con la cantidad disponible y el stock mínimo.
 * Cuando la cantidad baja del stock mínimo, el producto aparece en "stock crítico"
 * del dashboard del admin.
 */
package com.producto.ms_producto.inventario.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "inventarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Inventario {

    // El ID lo pone el servidor al crear el inventario (igual que en productos)
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Positive(message = "El ID del inventario debe ser mayor que cero")
    private Long id;

    @NotNull(message = "El ID del producto es obligatorio")
    @Positive(message = "El ID del producto debe ser mayor que cero")
    @Column(unique = true, nullable = false)
    private Long productoId;

    @NotNull(message = "La cantidad disponible es obligatoria")
    @Min(value = 0, message = "La cantidad no puede ser negativa")
    private Integer cantidadDisponible;

    @NotNull(message = "El stock mínimo es obligatorio")
    @Min(value = 0, message = "El stock mínimo no puede ser negativo")
    private Integer stockMinimo;
}