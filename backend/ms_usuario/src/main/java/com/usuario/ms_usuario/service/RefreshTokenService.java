package com.usuario.ms_usuario.service;

import com.usuario.ms_usuario.model.RefreshToken;
import com.usuario.ms_usuario.repository.RefreshTokenRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository repository;
    private final long expiracionDias;

    private final SecureRandom random = new SecureRandom();

    public RefreshTokenService(
            RefreshTokenRepository repository,
            @Value("${jwt.refresh-expiracion-dias:7}")
            long expiracionDias) {

        this.repository = repository;
        this.expiracionDias = expiracionDias;
    }

    // Genera un token aleatorio seguro.
    @Transactional
    public String generarToken(Long usuarioId) {

        return crearToken(
                usuarioId,
                Instant.now().plus(
                        expiracionDias,
                        ChronoUnit.DAYS
                )
        );
    }

    private String crearToken(
            Long usuarioId,
            Instant expiracion) {

        byte[] bytes = new byte[32];
        random.nextBytes(bytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setUsuarioId(usuarioId);
        refreshToken.setTokenHash(calcularHash(token));
        refreshToken.setFechaExpiracion(expiracion);
        refreshToken.setRevocado(false);

        repository.save(refreshToken);

        return token;
    }

    // Comprueba que el refresh token exista y siga vigente.
    @Transactional
    public RefreshToken validarToken(String token) {

        RefreshToken refreshToken = repository
                .findByTokenHash(calcularHash(token))
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Refresh token inválido"
                        )
                );

        if (refreshToken.isRevocado()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Refresh token revocado"
            );
        }

        if (!refreshToken.getFechaExpiracion()
                .isAfter(Instant.now())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Refresh token vencido"
            );
        }

        return refreshToken;
    }

    // Revoca el token anterior y genera uno nuevo.
    @Transactional
    public String rotarToken(RefreshToken anterior) {

        anterior.setRevocado(true);
        repository.save(anterior);

        return crearToken(
                anterior.getUsuarioId(),
                anterior.getFechaExpiracion()
        );
    }

    // Cerrar una sesión.
    @Transactional
    public void revocarToken(String token) {

        repository.findByTokenHash(calcularHash(token))
                .ifPresent(refreshToken -> {

                    refreshToken.setRevocado(true);
                    repository.save(refreshToken);
                });
    }

    // Eliminar todos los refresh tokens de un usuario.
    @Transactional
    public void eliminarTokensUsuario(Long usuarioId) {

        repository.deleteByUsuarioId(usuarioId);
    }

    // SHA-256: la base de datos nunca almacena
    // el refresh token original.
    private String calcularHash(String token) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException e) {

            throw new IllegalStateException(
                    "No se pudo calcular el hash del token",
                    e
            );
        }
    }
}