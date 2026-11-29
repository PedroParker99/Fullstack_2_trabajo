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