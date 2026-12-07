/*
 * Pedido.java — LA TABLA "pedidos" (db_pedido)
 *
 * El "encabezado" de una compra: quién compró (usuarioId), a dónde (direccionId y
 * el texto direccionEntrega), cuándo, el estado y los montos.
 * Montos: subtotal (sin descuento) - descuento (del cupón) = total.
 * Estados: PENDIENTE -> CONFIRMADO (pagado) -> ENVIADO -> ENTREGADO, o CANCELADO.
 * Los productos comprados no están aquí: van en DetallePedido (una fila por producto).
 * referenciaCupon: código único de la compra para registrar el uso del cupón en ms_cupon.
 */
package com.pedido.ms_pedido.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pedidos")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotNull(message = "El ID del usuario es obligatorio")
    private Long usuarioId;

    @NotNull(message = "El ID de la dirección es obligatorio")
    @Column(name = "direccion_id")
    private Long direccionId;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime fechaPedido;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private String estado;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    @Column(precision = 12, scale = 2)
    private BigDecimal total;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private String direccionEntrega;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    @Column(name = "cupon_id")
    private Long cuponId;

    @Column(name = "codigo_cupon")
    private String codigoCupon;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    @Column(name = "referencia_cupon", unique = true, length = 36)
    private String referenciaCupon;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    @Column(precision = 12, scale = 2)
    private BigDecimal subtotal;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    @Column(precision = 12, scale = 2)
    private BigDecimal descuento;
}