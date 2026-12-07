/*
 * DireccionRepository.java — ACCESO A LA BASE DE DATOS DB_DIRECCION
 *
 * Es una interfaz que extiende JpaRepository: Spring Data JPA escribe el SQL por nosotros.
 * Ya trae listos findAll(), findById(), save(), deleteById(), existsById()...
 * Los métodos extra se crean solo con el NOMBRE (Spring lo traduce a SQL):
 *   findByUsuarioId(id)        -> SELECT * ... WHERE usuario_id = ?
 *   findTopByOrderByIdDesc()   -> el registro con el id más alto (para calcular el siguiente id).
 */
package com.direccion.ms_direccion.repository;

import com.direccion.ms_direccion.model.Direccion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DireccionRepository extends JpaRepository<Direccion, Long> {

    List<Direccion> findByUsuarioId(Long usuarioId);

    Optional<Direccion> findByUsuarioIdAndPredeterminadaTrue(Long usuarioId);

    boolean existsByUsuarioId(Long usuarioId);

    // La dirección con el ID más alto. La uso para calcular el ID de la siguiente.
    Optional<Direccion> findTopByOrderByIdDesc();

}