package com.pedido.ms_pedido.repository;

import com.pedido.ms_pedido.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findByUsuarioId(Long usuarioId);

    boolean existsByDireccionId(Long direccionId);

    @Query(value = "SELECT * FROM pedidos WHERE id = :id FOR UPDATE", nativeQuery = true)
    Optional<Pedido> buscarParaActualizar(@Param("id") Long id);
}