/*
 * SeguridadConfig.java — LAS REGLAS DE SEGURIDAD DE ms_usuario
 *
 * Tiene dos "beans" (objetos que Spring crea y comparte):
 *   1. passwordEncoder: BCrypt, para guardar las contraseñas encriptadas (hash).
 *   2. cadenaDeSeguridad: las reglas de acceso:
 *      - Registrarse (POST /api/usuarios) y login: PÚBLICOS (aún no tienes token).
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

// Las reglas de quién puede usar qué endpoint en ms_usuario.
//   permitAll()        = cualquiera, sin token
//   authenticated()    = cualquiera con un token válido
//   hasRole("ADMIN")   = solo si el token dice rol ADMIN
// Sin token (o con token falso) responde 401; con token pero sin el rol, 403.
// El ORDEN importa: Spring usa la primera regla que calce con la petición.
// Ojo: que un CLIENTE vea solo SUS datos se revisa en los controllers (clase Permisos).
@Configuration
public class SeguridadConfig {

    // Un solo encriptador para toda la aplicación (BCrypt, para las contraseñas).
    // Spring lo crea una vez y lo inyecta donde se necesite (por ejemplo, en UsuarioService).
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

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
                        // Registrarse e iniciar sesión: obvio que sin token (todavía no tienes uno)
                        .requestMatchers(HttpMethod.POST, "/api/usuarios", "/api/usuarios/login").permitAll()
                        // La lista completa de usuarios o de favoritos: solo el admin
                        .requestMatchers(HttpMethod.GET, "/api/usuarios", "/api/favoritos").hasRole("ADMIN")
                        // Borrar cuentas: solo el admin
                        .requestMatchers(HttpMethod.DELETE, "/api/usuarios/**").hasRole("ADMIN")
                        // Todo lo demás (ver o editar SU perfil, SUS favoritos): con sesión,
                        // y el controller revisa que los datos sean suyos
                        .requestMatchers("/api/**").authenticated()
                        // Cualquier otra cosa (por ejemplo la página /error de Spring) queda libre
                        .anyRequest().permitAll()
                )
                // Mi filtro va antes que el filtro normal de usuario/contraseña de Spring
                .addFilterBefore(new JwtFiltro(jwtService), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
