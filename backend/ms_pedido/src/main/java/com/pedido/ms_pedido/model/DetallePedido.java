/*
 * DetallePedido.java — LA TABLA "detalles_pedido" (db_pedido)
 *
 * Cada fila es un producto dentro de un pedido: qué producto, cuántos,
 * a qué precio se vendió (precioUnitario) y el subtotal (precio x cantidad).
 * Se guarda el precio del momento: si mañana el producto sube, el pedido antiguo no cambia.
 */
package com.pedido.ms_pedido.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

@Entity
@Table(name = "detalles_pedido")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DetallePedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private Long pedidoId;

    @NotNull(message = "El ID del producto es obligatorio")
    private Long productoId;

    @NotNull(message = "La cantidad es obligatoria")
    @Positive(message = "La cantidad debe ser mayor que cero")
    private Integer cantidad;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    @Column(precision = 12, scale = 2)
    private BigDecimal precioUnitario;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    @Column(precision = 12, scale = 2)
    private BigDecimal subtotal;
}
