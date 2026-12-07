/*
 * SeguridadConfig.java — LAS REGLAS DE SEGURIDAD DE ms_direccion
 *
 * Resumen:
 *   - Listar TODAS las direcciones: solo ADMIN.
 *   - El resto: cualquiera con token válido; pero en el controller se revisa con
 *     Permisos que el cliente solo toque SUS direcciones.
 * Sin token -> 401. Con token pero sin permiso -> 403.
 */
package com.direccion.ms_direccion.config;

import com.direccion.ms_direccion.security.JwtFiltro;
import com.direccion.ms_direccion.security.JwtService;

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
                                HttpMethod.OPTIONS,
                                "/**"
                        ).permitAll()

                        // Swagger.
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // Listar todas las direcciones.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/direcciones"
                        ).hasRole("ADMIN")

                        // Consultar si un usuario tiene direcciones.
                        // Necesario para eliminar clientes.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/direcciones/usuario/*/existe"
                        ).hasAnyRole("SERVICIO", "ADMIN")

                        // Consultar direcciones.
                        // El controller verifica la propiedad.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/direcciones/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "CLIENTE",
                                "SERVICIO"
                        )

                        // Crear direcciones.
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/direcciones/**"
                        ).hasAnyRole("ADMIN", "CLIENTE")

                        // Actualizar direcciones.
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/v1/direcciones/**"
                        ).hasAnyRole("ADMIN", "CLIENTE")

                        // Cambiar dirección predeterminada.
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/v1/direcciones/**"
                        ).hasAnyRole("ADMIN", "CLIENTE")

                        // Eliminar direcciones.
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/v1/direcciones/**"
                        ).hasAnyRole("ADMIN", "CLIENTE")

                        // Cualquier otra ruta queda restringida.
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