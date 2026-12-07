/*
 * SeguridadConfig.java — LAS REGLAS DE SEGURIDAD DE ms_pedido
 *
 * Resumen:
 *   - Listar todos los pedidos, cambiar el estado o borrar: solo ADMIN.
 *   - Preguntar si una dirección tiene pedidos: SERVICIO (ms_direccion) o ADMIN.
 *   - Crear, pagar y ver mis pedidos: cualquiera con token (y Permisos revisa que sean tuyos).
 * Sin token -> 401. Con token pero sin permiso -> 403.
 */
package com.pedido.ms_pedido.config;

import com.pedido.ms_pedido.security.JwtFiltro;
import com.pedido.ms_pedido.security.JwtService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SeguridadConfig {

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

                        // Peticiones CORS.
                        .requestMatchers(
                                HttpMethod.OPTIONS, "/**"
                        ).permitAll()

                        // Swagger.
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // Consultas internas entre microservicios.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/pedidos/direccion/*/existe",
                                "/api/v1/pedidos/producto/*/existe",
                                "/api/v1/pedidos/usuario/*/existe"
                        ).hasAnyRole("SERVICIO", "ADMIN")

                        // ADMIN y VENDEDOR pueden listar pedidos.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/pedidos"
                        ).hasAnyRole("ADMIN", "VENDEDOR")

                        // Consultas de pedidos.
                        // El controller verifica los permisos.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/pedidos/*",
                                "/api/v1/pedidos/*/detalles",
                                "/api/v1/pedidos/usuario/*"
                        ).hasAnyRole(
                                "ADMIN",
                                "VENDEDOR",
                                "CLIENTE",
                                "SERVICIO"
                        )

                        // Crear pedidos: administrador o cliente.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/pedidos"
                        ).hasAnyRole("ADMIN", "CLIENTE")

                        // Pago desde el checkout, si existe la ruta.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/pedidos/*/pago"
                        ).hasAnyRole("ADMIN", "CLIENTE")

                        // Cambiar estado: solo ADMIN.
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/v1/pedidos/*/estado"
                        ).hasRole("ADMIN")

                        // Eliminar pedidos: solo ADMIN.
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/v1/pedidos/**"
                        ).hasRole("ADMIN")

                        // Cualquier otra ruta API queda restringida.
                        .requestMatchers("/api/v1/**")
                        .denyAll()

                        .anyRequest().permitAll()
                )

                .addFilterBefore(
                        new JwtFiltro(jwtService),
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}