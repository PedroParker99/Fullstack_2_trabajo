package com.producto.ms_producto.security;

import org.springframework.http.HttpRequest;
import org.springframework.http.client.ClientHttpRequestExecution;
import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class TokenServicioInterceptor
        implements ClientHttpRequestInterceptor {

    private final JwtService jwtService;

    public TokenServicioInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public ClientHttpResponse intercept(
            HttpRequest request,
            byte[] body,
            ClientHttpRequestExecution execution
    ) throws IOException {

        request.getHeaders().setBearerAuth(
                jwtService.generarTokenServicio()
        );

        return execution.execute(request, body);
    }
}