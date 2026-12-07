/*
 * CorsConfig.java — PERMISO PARA QUE REACT LE HABLE A MS_DIRECCION
 *
 * El navegador, por seguridad, bloquea las peticiones de una página (localhost:5173)
 * a otra dirección distinta (localhost:8086). Eso se llama CORS.
 * Aquí le decimos al backend: "acepta peticiones que vengan de http://localhost:5173",
 * con los métodos GET, POST, PUT, PATCH, DELETE y cualquier encabezado (incluido Authorization, el del token).
 * SeguridadConfig usa esta configuración con .cors(...).
 */
package com.direccion.ms_direccion.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

// Antes el CORS se configuraba con WebMvcConfigurer. Ahora que este servicio usa
// Spring Security, el CORS tiene que pasar por Security (si no, el navegador
// bloquea la petición "OPTIONS" que hace antes de mandar el token).
@Configuration
public class CorsConfig {

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173")); // React
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*")); // incluye Authorization

        UrlBasedCorsConfigurationSource fuente = new UrlBasedCorsConfigurationSource();
        fuente.registerCorsConfiguration("/api/v1/**", config);
        return fuente;
    }
}
