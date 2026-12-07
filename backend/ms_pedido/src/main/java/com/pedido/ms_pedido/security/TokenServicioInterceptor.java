/*
 * TokenServicioInterceptor.java — TOKEN PARA QUE MS_PEDIDO HABLE CON OTROS MICROSERVICIOS
 *
 * Problema: los otros microservicios piden token, pero cuando ms_pedido les hace una
 * llamada no hay ninguna persona detrás. Solución: este interceptor fabrica un
 * "token de servicio" (rol SERVICIO, dura 5 minutos) y se lo pone a cada petición
 * que sale por RestClient, en el encabezado Authorization.
 */
package com.pedido.ms_pedido.security;

import org.springframework.http.HttpRequest;
import org.springframework.http.client.ClientHttpRequestExecution;
import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.stereotype.Component;

import java.io.IOException;

// Cuando este microservicio le pide algo a otro, los otros ahora piden token.
// Este "interceptor" le pega a cada llamada un token de servicio (rol SERVICIO),
// igual que el interceptor de Axios en React le pega el token de la persona.
@Component
public class TokenServicioInterceptor implements ClientHttpRequestInterceptor {

    private final JwtService jwtService;

    public TokenServicioInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public ClientHttpResponse intercept(HttpRequest request, byte[] body,
                                        ClientHttpRequestExecution execution) throws IOException {
        request.getHeaders().setBearerAuth(jwtService.generarTokenServicio());
        return execution.execute(request, body);
    }
}
