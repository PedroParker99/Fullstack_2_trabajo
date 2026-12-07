/*
 * SeguridadConfig.java — LAS REGLAS DE SEGURIDAD DE ms_producto
 *
 * Resumen:
 *   - Ver productos e inventarios (GET): PÚBLICO, porque la tienda se ve sin iniciar sesión.
 *   - Descontar o agregar stock: ADMIN o SERVICIO (ms_pedido al comprar o cancelar).
 *   - Crear, editar o borrar productos e inventarios: solo ADMIN.
 * Sin token -> 401. Con token pero sin el rol -> 403.
 */
package com.producto.ms_producto.config;

import com.producto.ms_producto.security.JwtFiltro;
import com.producto.ms_producto.security.JwtService;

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

// Las reglas de quién puede usar qué endpoint en ms_producto.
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
                        // El catálogo es público: cualquiera puede ver productos y stock
                        .requestMatchers(HttpMethod.GET, "/api/v1/productos/**", "/api/v1/inventarios/**").permitAll()
                        // Descontar o devolver stock lo hace ms_pedido al comprar o cancelar (o el admin)
                        .requestMatchers(HttpMethod.PATCH,
                                "/api/v1/inventarios/producto/*/descontar",
                                "/api/v1/inventarios/producto/*/agregar").hasAnyRole("ADMIN", "SERVICIO")
                        // Crear, editar o borrar productos e inventario: solo el admin
                        .requestMatchers("/api/v1/**").hasRole("ADMIN")
                        // Cualquier otra cosa (por ejemplo la página /error de Spring) queda libre
                        .anyRequest().permitAll()
                )
                // Mi filtro va antes que el filtro normal de usuario/contraseña de Spring
                .addFilterBefore(new JwtFiltro(jwtService), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
