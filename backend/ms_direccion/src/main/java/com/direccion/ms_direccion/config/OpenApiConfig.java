/*
 * OpenApiConfig.java — CONFIGURACIÓN DE SWAGGER (DOCUMENTACIÓN DE LA API)
 *
 * Swagger es una página para ver y probar los endpoints sin usar Postman:
 *   http://localhost:8086/swagger-ui.html
 * Aquí se pone el título de la API y se agrega el botón "Authorize",
 * donde se pega el token JWT para probar los endpoints protegidos.
 */
package com.direccion.ms_direccion.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;

import org.springframework.context.annotation.Configuration;

// Esto agrega el botón "Authorize" en Swagger: ahí se pega el token
// (el que entrega el login de ms_usuario) para probar los endpoints protegidos.
@Configuration
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
@OpenAPIDefinition(security = @SecurityRequirement(name = "bearerAuth"))
public class OpenApiConfig {
}
