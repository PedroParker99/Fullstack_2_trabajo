/*
 * JwtFiltro.java — EL "PORTERO" QUE REVISA EL TOKEN EN CADA PETICIÓN
 *
 * Se ejecuta UNA vez por cada petición que llega a ms_direccion (OncePerRequestFilter).
 * Pasos:
 *   1. Busca el encabezado "Authorization: Bearer <token>".
 *   2. Si no hay token, deja pasar la petición SIN usuario
 *      (después SeguridadConfig decide si esa ruta era pública o responde 401).
 *   3. Si hay token, lo valida con JwtService (firma y fecha de vencimiento).
 *   4. Si es válido, le dice a Spring quién es el usuario y su rol (ROLE_CLIENTE,
 *      ROLE_ADMIN o ROLE_SERVICIO). Con eso funcionan los hasRole(...) y los permisos.
 */
package com.direccion.ms_direccion.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

// Este filtro se ejecuta ANTES que los controllers, en cada petición.
// Lo único que hace es mirar si viene "Authorization: Bearer <token>" y,
// si el token es válido, le cuenta a Spring Security quién es y qué rol tiene.
// No decide si puede pasar o no: eso lo deciden las reglas de SeguridadConfig.
public class JwtFiltro extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtFiltro(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String cabecera = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (cabecera != null && cabecera.startsWith("Bearer ")) {
            String token = cabecera.substring(7); // saco la palabra "Bearer "

            try {
                Claims datos = jwtService.validarToken(token);
                String rol = datos.get("rol", String.class);
                Number id = datos.get("id", Number.class); // los tokens de servicio no traen id

                UsuarioAutenticado usuario = new UsuarioAutenticado(
                        id == null ? null : id.longValue(),
                        datos.getSubject(),
                        rol
                );

                // Spring Security trabaja con roles que empiezan con "ROLE_"
                UsernamePasswordAuthenticationToken autenticacion =
                        new UsernamePasswordAuthenticationToken(
                                usuario,
                                null,
                                List.of(new SimpleGrantedAuthority("ROLE_" + rol))
                        );

                SecurityContextHolder.getContext().setAuthentication(autenticacion);

            } catch (JwtException | IllegalArgumentException e) {
                // Token falso o vencido: no lo dejo autenticado.
                // Si la ruta necesita sesión, Spring responde 401 solito.
                SecurityContextHolder.clearContext();
            }
        }

        filterChain.doFilter(request, response);
    }
}
