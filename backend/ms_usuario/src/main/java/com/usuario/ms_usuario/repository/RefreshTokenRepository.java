package com.usuario.ms_usuario.repository;

import com.usuario.ms_usuario.model.RefreshToken;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, Long> {

    @Query(
        value = "SELECT * FROM refresh_tokens WHERE token_hash = :tokenHash FOR UPDATE",
        nativeQuery = true
    )
    Optional<RefreshToken> findByTokenHash(
            @Param("tokenHash") String tokenHash
    );

    void deleteByUsuarioId(Long usuarioId);
}