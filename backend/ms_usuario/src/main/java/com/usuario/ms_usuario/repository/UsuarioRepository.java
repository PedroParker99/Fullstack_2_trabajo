package com.usuario.ms_usuario.repository;

import com.usuario.ms_usuario.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByCorreo(String correo);

    boolean existsByCorreo(String correo);

    // El usuario con el ID más alto. Lo uso para calcular el ID del siguiente.
    // (Spring arma la consulta solo, a partir del nombre del método.)
    Optional<Usuario> findTopByOrderByIdDesc();
}