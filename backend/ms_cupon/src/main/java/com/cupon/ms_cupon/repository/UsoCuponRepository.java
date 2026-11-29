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