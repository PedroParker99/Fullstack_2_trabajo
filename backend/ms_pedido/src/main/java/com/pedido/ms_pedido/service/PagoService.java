/*
 * PagoService.java — LA LÓGICA DEL PAGO SIMULADO
 *
 * Reglas (preguntas típicas de examen):
 *   - Solo el dueño del pedido lo puede pagar.
 *   - Solo se paga un pedido PENDIENTE (no se puede pagar dos veces).
 *   - Tarjeta terminada en 0000 -> RECHAZADO -> el pedido pasa a CANCELADO
 *     (y se devuelven solos el stock y el uso del cupón).
 *   - Cualquier otra -> APROBADO -> el pedido pasa a CONFIRMADO.
 */
package com.pedido.ms_pedido.service;

import com.pedido.ms_pedido.dto.PagoRequest;
import com.pedido.ms_pedido.model.Pedido;
import com.pedido.ms_pedido.security.Permisos;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

// Pago SIMULADO: no se conecta con ningún banco ni con Transbank.
// La idea es imitar lo que pasaría en una tienda real:
//   - si el banco "aprueba", el pedido pasa a CONFIRMADO
//   - si el banco "rechaza", el pedido se CANCELA
// Para poder probar los dos casos inventamos una regla:
// las tarjetas que terminan en 0000 siempre se rechazan.
@Service
public class PagoService {

    // Tarjeta de prueba que siempre se rechaza (termina en 0000)
    private static final String ULTIMOS_DIGITOS_RECHAZO = "0000";

    private final PedidoService pedidoService;

    // No repetí código: uso el PedidoService que ya existía
    // para buscar el pedido y para cambiarle el estado.
    public PagoService(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    public Pedido pagar(Long pedidoId, PagoRequest datos) {

        Pedido pedido = pedidoService.buscarPedido(pedidoId);

        // Solo el dueño del pedido lo puede pagar
        Permisos.verificarDueno(pedido.getUsuarioId());

        // Solo se puede pagar una vez, y solo si el pedido está esperando el pago
        if (!"PENDIENTE".equals(pedido.getEstado())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Este pedido ya fue pagado o cancelado"
            );
        }

        boolean aprobado = !ULTIMOS_DIGITOS_RECHAZO.equals(datos.ultimos4());

        if (aprobado) {
            return pedidoService.actualizarEstado(pedidoId, "CONFIRMADO");
        }

        // Si se rechaza, cancelar el pedido ya devuelve solo el stock
        // y el uso del cupón (esa lógica ya estaba hecha en actualizarEstado).
        return pedidoService.actualizarEstado(pedidoId, "CANCELADO");
    }
}
