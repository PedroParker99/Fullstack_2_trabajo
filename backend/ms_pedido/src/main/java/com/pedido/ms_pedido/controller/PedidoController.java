/*
 * PedidoController.java — LAS RUTAS DE ms_pedido (/api/v1/pedidos)
 *
 * Los "record" de arriba son la forma del JSON que llega al crear un pedido
 * o al cambiar su estado. Se revisa con Permisos que el cliente solo vea
 * o cree pedidos a su nombre.
 */
package com.pedido.ms_pedido.controller;

import com.pedido.ms_pedido.model.DetallePedido;
import com.pedido.ms_pedido.model.Pedido;
import com.pedido.ms_pedido.security.Permisos;
import com.pedido.ms_pedido.service.PedidoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    public record CrearPedidoRequest(
            @Valid Pedido pedido,
            List<@Valid DetallePedido> detalles
    ) {
    }

    public record ActualizarEstadoRequest(String estado) {
    }

    // ADMIN y VENDEDOR.
    @Operation(summary = "Listar todos los pedidos")
    @GetMapping
    public List<Pedido> listarPedidos() {

        return pedidoService.listarPedidos();
    }

    // Consultar un pedido.
    @Operation(summary = "Buscar un pedido por ID")
    @ApiResponse(
            responseCode = "200",
            description = "Pedido encontrado"
    )
    @ApiResponse(
            responseCode = "404",
            description = "Pedido no encontrado"
    )
    @GetMapping("/{id}")
    public Pedido buscarPedido(@PathVariable Long id) {

        Pedido pedido = pedidoService.buscarPedido(id);

        Permisos.verificarLectura(
                pedido.getUsuarioId()
        );

        return pedido;
    }

    // Consultar historial de pedidos.
    @Operation(summary = "Buscar pedidos de un usuario")
    @GetMapping("/usuario/{usuarioId}")
    public List<Pedido> buscarPedidosPorUsuario(
            @PathVariable Long usuarioId) {

        Permisos.verificarLectura(usuarioId);

        return pedidoService.buscarPedidosPorUsuario(usuarioId);
    }

    // Consultar productos de un pedido.
    @Operation(summary = "Consultar los productos de un pedido")
    @GetMapping("/{id}/detalles")
    public List<DetallePedido> listarDetalles(
            @PathVariable Long id) {

        Pedido pedido = pedidoService.buscarPedido(id);

        Permisos.verificarLectura(
                pedido.getUsuarioId()
        );

        return pedidoService.listarDetalles(id);
    }

    // Crear pedido: ADMIN o CLIENTE.
    @Operation(summary = "Crear un pedido con sus productos")
    @ApiResponse(
            responseCode = "201",
            description = "Pedido creado"
    )
    @ApiResponse(
            responseCode = "400",
            description = "Datos inválidos"
    )
    @PostMapping
    public ResponseEntity<Pedido> crearPedido(
            @Valid @RequestBody CrearPedidoRequest solicitud) {

        if (solicitud.pedido() != null) {

            Permisos.verificarDueno(
                    solicitud.pedido().getUsuarioId()
            );
        }

        Pedido nuevoPedido = pedidoService.crearPedido(
                solicitud.pedido(),
                solicitud.detalles()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(nuevoPedido);
    }

    // Cambiar estado: solo ADMIN.
    @Operation(summary = "Actualizar el estado de un pedido")
    @ApiResponse(
            responseCode = "200",
            description = "Estado actualizado"
    )
    @ApiResponse(
            responseCode = "400",
            description = "Estado inválido"
    )
    @ApiResponse(
            responseCode = "404",
            description = "Pedido no encontrado"
    )
    @PatchMapping("/{id}/estado")
    public Pedido actualizarEstado(
            @PathVariable Long id,
            @RequestBody ActualizarEstadoRequest solicitud) {

        return pedidoService.actualizarEstado(
                id,
                solicitud.estado()
        );
    }

    // Eliminar pedido cancelado: solo ADMIN.
    @Operation(summary = "Eliminar un pedido")
    @ApiResponse(
            responseCode = "204",
            description = "Pedido eliminado"
    )
    @ApiResponse(
            responseCode = "404",
            description = "Pedido no encontrado"
    )
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarPedido(
            @PathVariable Long id) {

        pedidoService.eliminarPedido(id);

        return ResponseEntity.noContent().build();
    }

    // Consultas internas entre microservicios.

    @Operation(summary = "Verificar si una dirección está asociada a pedidos")
    @GetMapping("/direccion/{direccionId}/existe")
    public boolean direccionTienePedidos(
            @PathVariable Long direccionId) {

        return pedidoService.direccionTienePedidos(direccionId);
    }

    @Operation(summary = "Verificar si un producto está asociado a pedidos")
    @GetMapping("/producto/{productoId}/existe")
    public boolean productoTienePedidos(
            @PathVariable Long productoId) {

        return pedidoService.productoTienePedidos(productoId);
    }

    @Operation(summary = "Verificar si un usuario tiene pedidos")
    @GetMapping("/usuario/{usuarioId}/existe")
    public boolean usuarioTienePedidos(
            @PathVariable Long usuarioId) {

        return pedidoService.usuarioTienePedidos(usuarioId);
    }
}