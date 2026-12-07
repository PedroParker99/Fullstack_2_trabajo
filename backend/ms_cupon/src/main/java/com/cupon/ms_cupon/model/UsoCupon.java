/*
 * UsoCupon.java — LA TABLA "usos_cupon" (HISTORIAL DE USOS DE UN CUPÓN)
 *
 * Cada vez que una compra usa un cupón se guarda una fila aquí, con una
 * "referencia del pedido" (un código UUID único) y un estado:
 *   CONSUMIDO -> el uso está contado.   DEVUELTO -> se canceló y se devolvió el uso.
 * Sirve para no descontar ni devolver dos veces el mismo uso
 * (por ejemplo, si ms_pedido repite una llamada por un error de red).
 * @ManyToOne: muchos usos pertenecen a un mismo cupón.
 */
package com.cupon.ms_cupon.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "usos_cupon")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsoCupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "cupon_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_uso_cupon"))
    private Cupon cupon;

    @Column(name = "referencia_pedido", nullable = false,
            unique = true, length = 36)
    private String referenciaPedido;

    @Column(nullable = false)
    private String estado;
}