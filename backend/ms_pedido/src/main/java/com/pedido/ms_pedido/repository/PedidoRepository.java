/*
 * PedidoRepository.java — ACCESO A LA BASE DE DATOS DB_PEDIDO
 *
 * Es una interfaz que extiende JpaRepository: Spring Data JPA escribe el SQL por nosotros.
 * Ya trae listos findAll(), findById(), save(), deleteById(), existsById()...
 * Los métodos extra se crean solo con el NOMBRE (Spring lo traduce a SQL):
 *   findByUsuarioId(id)        -> SELECT * ... WHERE usuario_id = ?
 *   findTopByOrderByIdDesc()   -> el registro con el id más alto (para calcular el siguiente id).
 */
package com.pedido.ms_pedido.repository;

import com.pedido.ms_pedido.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PedidoRepository
        extends JpaRepository<Pedido, Long> {

    List<Pedido> findByUsuarioId(Long usuarioId);

    boolean existsByDireccionId(Long direccionId);

    boolean existsByUsuarioId(Long usuarioId);

    @Query(
        value = "SELECT * FROM pedidos WHERE id = :id FOR UPDATE",
        nativeQuery = true
    )
    Optional<Pedido> buscarParaActualizar(
            @Param("id") Long id
    );
}