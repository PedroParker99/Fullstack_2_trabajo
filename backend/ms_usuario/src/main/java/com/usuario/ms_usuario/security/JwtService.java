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

    private final SecretKey clave;
    private final long expiracionMs;

    // @Value lee los valores de application.properties.
    public JwtService(@Value("${jwt.secreto}") String secreto,
                      @Value("${jwt.expiracion-minutos}") long expiracionMinutos) {
        // La clave en Base64 se convierte en una clave HMAC-SHA256.
        this.clave = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secreto));
        this.expiracionMs = expiracionMinutos * 60 * 1000;
    }

    // Crea el token con los datos que los demás servicios necesitarán:
    // quién es (subject = correo), su id y su rol.
    public String generarToken(Usuario usuario) {
        Date ahora = new Date();

        return Jwts.builder()
                .subject(usuario.getCorreo())
                .claim("id", usuario.getId())
                .claim("rol", usuario.getRol())
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + expiracionMs))
                .signWith(clave)
                .compact();
    }

    // Verifica la firma y la fecha de vencimiento, y devuelve los datos del token.
    // Si el token fue modificado o ya venció, lanza una excepción (JwtException).
    // Lo usaremos en el paso 5 para proteger los endpoints.
    public Claims validarToken(String token) {
        return Jwts.parser()
                .verifyWith(clave)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}