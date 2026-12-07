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

// Las reglas de quién puede usar qué endpoint en ms_pedido.
//   permitAll()        = cualquiera, sin token
//   authenticated()    = cualquiera con un token válido
//   hasRole("ADMIN")   = solo si el token dice rol ADMIN
// Sin token (o con token falso) responde 401; con token pero sin el rol, 403.
// El ORDEN importa: Spring usa la primera regla que calce con la petición.
// Ojo: que un CLIENTE vea solo SUS datos se revisa en los controllers (clase Permisos).
@Configuration
public class SeguridadConfig {

    @Bean
    public SecurityFilterChain cadenaDeSeguridad(HttpSecurity http, JwtService jwtService) throws Exception {
        http
                // No usamos sesiones ni formularios de Spring: todo va con el token
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults()) // usa el CorsConfig de esta misma carpeta
                .sessionManagement(sesion -> sesion.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .httpBasic(basic -> basic.disable())
                .formLogin(form -> form.disable())
                // Sin token válido -> 401 (si no lo pongo, Spring responde 403 para todo)
                .exceptionHandling(errores -> errores
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .authorizeHttpRequests(reglas -> reglas
                        // El navegador pregunta con OPTIONS antes de mandar el token (CORS)
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        // Swagger libre para poder probar
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                        // La lista de TODOS los pedidos, cambiar su estado o borrarlos: solo el admin
                        .requestMatchers(HttpMethod.GET, "/api/pedidos").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/pedidos/*/estado").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/pedidos/**").hasRole("ADMIN")
                        // Esta la usa ms_direccion antes de borrar una dirección
                        .requestMatchers(HttpMethod.GET, "/api/pedidos/direccion/*/existe").hasAnyRole("SERVICIO", "ADMIN")
                        // Todo lo demás (comprar, pagar, ver SUS pedidos): con sesión,
                        // y el controller revisa que sean suyos
                        .requestMatchers("/api/**").authenticated()
                        // Cualquier otra cosa (por ejemplo la página /error de Spring) queda libre
                        .anyRequest().permitAll()
                )
                // Mi filtro va antes que el filtro normal de usuario/contraseña de Spring
                .addFilterBefore(new JwtFiltro(jwtService), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
