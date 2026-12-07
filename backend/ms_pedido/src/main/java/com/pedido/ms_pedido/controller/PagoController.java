/*
 * PagoController.java — LA RUTA DEL PAGO SIMULADO
 *
 * POST /api/v1/pedidos/{id}/pago con { titular, ultimos4 }.
 * Le pasa todo a PagoService, que decide si se aprueba o se rechaza.
 */
package com.pedido.ms_pedido.controller;

import com.pedido.ms_pedido.dto.PagoRequest;
import com.pedido.ms_pedido.model.Pedido;
import com.pedido.ms_pedido.service.PagoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

// Hice un controller aparte para el pago, así no tuve que tocar
// el PedidoController que ya funcionaba. La ruta igual queda dentro de /api/v1/pedidos.
@RestController
@RequestMapping("/api/v1/pedidos")
public class PagoController {

    private final PagoService pagoService;

    public PagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @Operation(summary = "Pagar un pedido (pago simulado)")
    @ApiResponse(responseCode = "200", description = "Pago procesado: el pedido queda CONFIRMADO o CANCELADO")
    @ApiResponse(responseCode = "400", description = "Datos de pago inválidos")
    @ApiResponse(responseCode = "404", description = "Pedido no encontrado")
    @ApiResponse(responseCode = "409", description = "El pedido ya fue pagado o cancelado")
    @PostMapping("/{id}/pago")
    public Pedido pagar(@PathVariable Long id, @Valid @RequestBody PagoRequest datos) {
        return pagoService.pagar(id, datos);
    }
}
