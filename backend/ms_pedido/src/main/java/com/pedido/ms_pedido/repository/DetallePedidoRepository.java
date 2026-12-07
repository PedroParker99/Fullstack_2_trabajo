/*
 * DetallePedidoRepository.java — ACCESO A LA BASE DE DATOS DB_PEDIDO
 *
 * Es una interfaz que extiende JpaRepository: Spring Data JPA escribe el SQL por nosotros.
 * Ya trae listos findAll(), findById(), save(), deleteById(), existsById()...
 * Los métodos extra se crean solo con el NOMBRE (Spring lo traduce a SQL):
 *   findByUsuarioId(id)        -> SELECT * ... WHERE usuario_id = ?
 *   findTopByOrderByIdDesc()   -> el registro con el id más alto (para calcular el siguiente id).
 */
package com.pedido.ms_pedido.repository;

import com.pedido.ms_pedido.model.DetallePedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DetallePedidoRepository
        extends JpaRepository<DetallePedido, Long> {

    List<DetallePedido> findByPedidoId(Long pedidoId);

    void deleteByPedidoId(Long pedidoId);

    // Comprueba si un producto está asociado a algún pedido.
    boolean existsByProductoId(Long productoId);
}