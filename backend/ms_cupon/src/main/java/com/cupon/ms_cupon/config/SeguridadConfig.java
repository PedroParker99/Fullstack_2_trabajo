/*
 * SeguridadConfig.java — LAS REGLAS DE SEGURIDAD DE ms_cupon
 *
 * Aquí se decide quién puede usar cada ruta. Resumen:
 *   - Validar un cupón (GET /api/v1/cupones/validar/{codigo}): CLIENTE, ADMIN o SERVICIO.
 *   - Consumir / devolver / restaurar un uso: solo SERVICIO (lo hace ms_pedido al comprar o cancelar).
 *   - Todo lo demás (listar, crear, editar, borrar cupones): solo ADMIN.
 * Sin token -> 401 (Unauthorized). Con token pero sin el rol -> 403 (Forbidden).
 * STATELESS: el servidor no guarda sesiones; cada petición trae su token.
 */
package com.cupon.ms_cupon.config;

import com.cupon.ms_cupon.security.JwtFiltro;
import com.cupon.ms_cupon.security.JwtService;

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

// Las reglas de quién puede usar qué endpoint en ms_cupon.
//   permitAll()        = cualquiera, sin token
//   hasRole("ADMIN")   = solo si el token dice rol ADMIN
// Sin token (o con token falso) responde 401; con token pero sin el rol, 403.
// El ORDEN importa: Spring usa la primera regla que calce con la petición.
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
                        // Revisar si un cupón sirve: cualquiera con sesión (checkout) o ms_pedido
                        .requestMatchers(HttpMethod.GET, "/api/v1/cupones/validar/**").hasAnyRole("CLIENTE", "ADMIN", "SERVICIO")
                        // Gastar o devolver un uso del cupón: solo ms_pedido, al comprar o cancelar
                        .requestMatchers(HttpMethod.PATCH,
                                "/api/v1/cupones/*/consumir/**",
                                "/api/v1/cupones/*/devolver/**",
                                "/api/v1/cupones/*/restaurar/**").hasRole("SERVICIO")
                        // Crear, ver, editar o borrar cupones: solo el admin
                        .requestMatchers("/api/v1/**").hasRole("ADMIN")
                        // Cualquier otra cosa (por ejemplo la página /error de Spring) queda libre
                        .anyRequest().permitAll()
                )
                // Mi filtro va antes que el filtro normal de usuario/contraseña de Spring
                .addFilterBefore(new JwtFiltro(jwtService), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
