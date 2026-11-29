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

    @Query(value = "SELECT * FROM cupones WHERE id = :id FOR UPDATE", nativeQuery = true)
    Optional<Cupon> buscarParaActualizar(@Param("id") Long id);
}