/*
 * UsuarioRepository.java — ACCESO A LA BASE DE DATOS DB_USUARIO
 *
 * Es una interfaz que extiende JpaRepository: Spring Data JPA escribe el SQL por nosotros.
 * Ya trae listos findAll(), findById(), save(), deleteById(), existsById()...
 * Los métodos extra se crean solo con el NOMBRE (Spring lo traduce a SQL):
 *   findByUsuarioId(id)        -> SELECT * ... WHERE usuario_id = ?
 *   findTopByOrderByIdDesc()   -> el registro con el id más alto (para calcular el siguiente id).
 */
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