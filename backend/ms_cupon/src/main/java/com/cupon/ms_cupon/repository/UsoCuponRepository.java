/*
 * UsoCuponRepository.java — ACCESO A LA BASE DE DATOS DB_CUPON
 *
 * Es una interfaz que extiende JpaRepository: Spring Data JPA escribe el SQL por nosotros.
 * Ya trae listos findAll(), findById(), save(), deleteById(), existsById()...
 * Los métodos extra se crean solo con el NOMBRE (Spring lo traduce a SQL):
 *   findByUsuarioId(id)        -> SELECT * ... WHERE usuario_id = ?
 *   findTopByOrderByIdDesc()   -> el registro con el id más alto (para calcular el siguiente id).
 */
package com.cupon.ms_cupon.repository;

import com.cupon.ms_cupon.model.UsoCupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsoCuponRepository extends JpaRepository<UsoCupon, Long> {

    Optional<UsoCupon> findByReferenciaPedido(String referenciaPedido);

    boolean existsByCuponId(Long cuponId);
}