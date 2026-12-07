/*
 * Producto.java — LA TABLA "productos" (db_producto)
 *
 * Nombre, descripción, precio (en pesos, sin decimales), stock, imagen, categoría y temática.
 * El stock "oficial" está en Inventario; aquí se guarda una copia para que la tienda
 * lo muestre rápido (InventarioService mantiene los dos iguales).
 * Validaciones: el nombre es obligatorio y el precio debe ser mayor a 0.
 */
package com.producto.ms_producto.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "productos")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Producto {

    // El ID lo pone el servidor al crear el producto (el admin no lo escribe).
    // Por eso ya no es obligatorio en el JSON; @Positive solo revisa si viene uno.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Positive(message = "El ID debe ser mayor que cero")
    private Long id;

    @NotBlank(message = "El nombre es obligatorio")
    @Column(nullable = false)
    private String nombre;

    @Column(length = 1000)
    private String descripcion;

    @NotNull(message = "El precio es obligatorio")
    @Positive(message = "El precio debe ser mayor a cero")
    @Column(nullable = false)
    private Integer precio;

    @NotNull(message = "El stock es obligatorio")
    @Min(value = 0, message = "El stock no puede ser negativo")
    @Column(nullable = false)
    private Integer stock;

    private String imagenUrl;

    private String categoria;

    private String tematica;
}
