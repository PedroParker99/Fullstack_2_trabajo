/*
 * InventarioRepository.java — ACCESO A LA BASE DE DATOS DB_PRODUCTO
 *
 * Es una interfaz que extiende JpaRepository: Spring Data JPA escribe el SQL por nosotros.
 * Ya trae listos findAll(), findById(), save(), deleteById(), existsById()...
 * Los métodos extra se crean solo con el NOMBRE (Spring lo traduce a SQL):
 *   findByUsuarioId(id)        -> SELECT * ... WHERE usuario_id = ?
 *   findTopByOrderByIdDesc()   -> el registro con el id más alto (para calcular el siguiente id).
 */
package com.producto.ms_producto.inventario.repository;

import com.producto.ms_producto.inventario.model.Inventario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;

public interface InventarioRepository extends JpaRepository<Inventario, Long> {

    Optional<Inventario> findByProductoId(Long productoId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM Inventario i WHERE i.productoId = :productoId")
    Optional<Inventario> findByProductoIdParaActualizar(
            @Param("productoId") Long productoId
    );

    boolean existsByProductoId(Long productoId);

    // El inventario con el ID más alto. Lo uso para calcular el ID del siguiente.
    Optional<Inventario> findTopByOrderByIdDesc();

    List<Inventario> findByCantidadDisponibleLessThanEqual(Integer cantidad);
}