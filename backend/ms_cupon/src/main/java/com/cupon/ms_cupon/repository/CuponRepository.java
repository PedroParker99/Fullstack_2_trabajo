/*
 * CuponRepository.java — ACCESO A LA BASE DE DATOS DB_CUPON
 *
 * Es una interfaz que extiende JpaRepository: Spring Data JPA escribe el SQL por nosotros.
 * Ya trae listos findAll(), findById(), save(), deleteById(), existsById()...
 * Los métodos extra se crean solo con el NOMBRE (Spring lo traduce a SQL):
 *   findByUsuarioId(id)        -> SELECT * ... WHERE usuario_id = ?
 *   findTopByOrderByIdDesc()   -> el registro con el id más alto (para calcular el siguiente id).
 */
package com.cupon.ms_cupon.repository;

import com.cupon.ms_cupon.model.Cupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CuponRepository extends JpaRepository<Cupon, Long> {

    Optional<Cupon> findByCodigoIgnoreCase(String codigo);

    boolean existsByCodigoIgnoreCase(String codigo);

    // El cupón con el ID más alto. Lo uso para calcular el ID del siguiente.
    Optional<Cupon> findTopByOrderByIdDesc();

    @Query(value = "SELECT * FROM cupones WHERE id = :id FOR UPDATE", nativeQuery = true)
    Optional<Cupon> buscarParaActualizar(@Param("id") Long id);
}