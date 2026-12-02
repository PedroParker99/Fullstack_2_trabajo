package com.pedido.ms_pedido.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

// Esto es lo que manda React cuando la persona paga.
// Ojo: a propósito NO viaja el número completo de la tarjeta ni el CVV,
// solo el nombre del titular y los últimos 4 dígitos (como en las boletas reales).
// Como es un pago de mentira, con eso nos basta.
public record PagoRequest(

        @NotBlank(message = "El nombre del titular es obligatorio")
        String titular,

        @Pattern(regexp = "\\d{4}", message = "Deben ser los últimos 4 dígitos de la tarjeta")
        String ultimos4
) {
}
