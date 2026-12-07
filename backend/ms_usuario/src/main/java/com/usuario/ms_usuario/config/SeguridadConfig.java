/*
 * SeguridadConfig.java — LAS REGLAS DE SEGURIDAD DE ms_usuario
 *
 * Tiene dos "beans" (objetos que Spring crea y comparte):
 *   1. passwordEncoder: BCrypt, para guardar las contraseñas encriptadas (hash).
 *   2. cadenaDeSeguridad: las reglas de acceso:
 *      - Registrarse (POST /api/v1/usuarios) y login: PÚBLICOS (aún no tienes token).
 *      - Listar todos los usuarios o favoritos y borrar usuarios: solo ADMIN.
 *      - Lo demás: con token, y Permisos revisa que sean tus datos.
 * Sin token -> 401. Con token pero sin permiso -> 403.
 */
package com.usuario.ms_usuario.config;

import com.usuario.ms_usuario.security.JwtFiltro;
import com.usuario.ms_usuario.security.JwtService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SeguridadConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain cadenaDeSeguridad(
            HttpSecurity http,
            JwtService jwtService) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())

                .sessionManagement(sesion -> sesion
                        .sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        ))

                .httpBasic(basic -> basic.disable())
                .formLogin(form -> form.disable())

                .exceptionHandling(errores -> errores
                        .authenticationEntryPoint(
                                new HttpStatusEntryPoint(
                                        HttpStatus.UNAUTHORIZED
                                )
                        ))

                .authorizeHttpRequests(reglas -> reglas

                        // CORS.
                        .requestMatchers(
                                HttpMethod.OPTIONS, "/**"
                        ).permitAll()

                        // Swagger.
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // CREAR USUARIOS CON ROL: SOLO ADMIN.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/usuarios/admin"
                        ).hasRole("ADMIN")

                        // Registro público y gestión de sesión.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/usuarios",
                                "/api/v1/usuarios/login",
                                "/api/v1/usuarios/renovar",
                                "/api/v1/usuarios/logout"
                        ).permitAll()

                        // Listar usuarios y favoritos.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/usuarios",
                                "/api/v1/favoritos"
                        ).hasRole("ADMIN")

                        // Eliminar usuarios.
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/v1/usuarios/**"
                        ).hasRole("ADMIN")

                        // Consultar usuarios.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/usuarios/*"
                        ).hasAnyRole(
                                "ADMIN",
                                "CLIENTE",
                                "SERVICIO"
                        )

                        // Actualizar usuarios.
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/v1/usuarios/*"
                        ).hasAnyRole(
                                "ADMIN",
                                "CLIENTE"
                        )

                        // Favoritos.
                        .requestMatchers(
                                "/api/v1/favoritos/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "CLIENTE"
                        )

                        // Denegar cualquier otra ruta API.
                        .requestMatchers("/api/v1/**").denyAll()

                        .anyRequest().permitAll()
                )

                .addFilterBefore(
                        new JwtFiltro(jwtService),
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}