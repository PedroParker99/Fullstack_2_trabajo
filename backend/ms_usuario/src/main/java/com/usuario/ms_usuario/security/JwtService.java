/*
 * JwtService.java — FABRICAR Y COMPROBAR LOS TOKENS JWT (ms_usuario)
 *
 * ms_usuario es el ÚNICO que crea tokens de personas: lo hace al hacer login.
 * generarToken(usuario): mete dentro del token el id (subject), el correo, el rol
 *   y la fecha de vencimiento, y lo FIRMA con la clave secreta (jwt.secreto).
 * validarToken(token): revisa la firma y que no esté vencido; si algo falla, lanza error.
 * Los otros 4 microservicios tienen la misma clave, así pueden comprobar el token solos.
 */

package com.usuario.ms_usuario.security;

import com.usuario.ms_usuario.model.Usuario;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    private static final long DURACION_TOKEN_SERVICIO_MS =
            5 * 60 * 1000;

    private final SecretKey clave;
    private final long expiracionMs;
    private final String nombreServicio;

    public JwtService(
            @Value("${jwt.secreto}") String secreto,
            @Value("${jwt.expiracion-minutos}") long expiracionMinutos,
            @Value("${spring.application.name}") String nombreServicio) {

        this.clave = Keys.hmacShaKeyFor(
                Decoders.BASE64.decode(secreto)
        );

        this.expiracionMs = expiracionMinutos * 60 * 1000;
        this.nombreServicio = nombreServicio;
    }

    // Token para usuarios que inician sesión.
    public String generarToken(Usuario usuario) {

        Date ahora = new Date();

        return Jwts.builder()
                .subject(usuario.getCorreo())
                .claim("id", usuario.getId())
                .claim("rol", usuario.getRol())
                .issuedAt(ahora)
                .expiration(new Date(
                        ahora.getTime() + expiracionMs
                ))
                .signWith(clave)
                .compact();
    }

    // Token para comunicación entre microservicios.
    public String generarTokenServicio() {

        Date ahora = new Date();

        return Jwts.builder()
                .subject(nombreServicio)
                .claim("rol", "SERVICIO")
                .issuedAt(ahora)
                .expiration(new Date(
                        ahora.getTime() + DURACION_TOKEN_SERVICIO_MS
                ))
                .signWith(clave)
                .compact();
    }

    // Validar firma y vencimiento del token.
    public Claims validarToken(String token) {

        return Jwts.parser()
                .verifyWith(clave)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}