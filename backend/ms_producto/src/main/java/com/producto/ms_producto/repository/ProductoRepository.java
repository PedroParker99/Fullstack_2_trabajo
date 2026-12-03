package com.producto.ms_producto.repository;

import com.producto.ms_producto.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    // El producto con el ID más alto. Lo uso para calcular el ID del siguiente.
    Optional<Producto> findTopByOrderByIdDesc();

}