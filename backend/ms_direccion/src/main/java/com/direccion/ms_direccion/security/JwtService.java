/*
 * JwtService.java — LEER Y COMPROBAR LOS TOKENS JWT EN MS_DIRECCION
 *
 * El token lo crea ms_usuario al hacer login, firmado con una clave secreta.
 * Todos los microservicios comparten esa misma clave (jwt.secreto en application.properties),
 * así cada uno puede comprobar que el token es auténtico sin preguntarle a ms_usuario.
 * Si alguien modifica el token, la firma ya no coincide y se rechaza.
 *
 * Además, este servicio sabe FABRICAR un "token de servicio" (rol SERVICIO, 5 minutos),
 * que usa TokenServicioInterceptor para llamar a los otros microservicios.
 */
package com.direccion.ms_direccion.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

// Copia del JwtService de ms_usuario, pero este servicio NO hace login:
//  - validarToken: revisa que el token que llega sea de verdad nuestro y no esté vencido
//  - generarTokenServicio: crea un token propio con rol SERVICIO para cuando
//    este microservicio le habla a otro (por ejemplo, ms_pedido a ms_producto)
// Todos los microservicios usan la MISMA clave secreta, si no, no se entienden.
@Service
public class JwtService {

    // El token de servicio dura poquito, total se crea uno nuevo en cada llamada
    private static final long DURACION_TOKEN_SERVICIO_MS = 5 * 60 * 1000;

    private final SecretKey clave;
    private final String nombreServicio;

    public JwtService(@Value("${jwt.secreto}") String secreto,
                      @Value("${spring.application.name}") String nombreServicio) {
        this.clave = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secreto));
        this.nombreServicio = nombreServicio;
    }

    // Si el token fue modificado o ya venció, esto lanza una excepción (JwtException)
    public Claims validarToken(String token) {
        return Jwts.parser()
                .verifyWith(clave)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Token "de máquina": no es de ninguna persona, es del propio microservicio
    // Token para llamadas entre microservicios (no representa a ninguna persona).
    public String generarTokenServicio() {
        Date ahora = new Date();

        return Jwts.builder()
                .subject(nombreServicio)
                .claim("rol", "SERVICIO")
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + DURACION_TOKEN_SERVICIO_MS))
                .signWith(clave)
                .compact();
    }
}
