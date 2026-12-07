/*
 * DireccionController.java — LAS RUTAS DE ms_direccion (/api/v1/direcciones)
 *
 * Antes de cada operación se revisa con Permisos.verificarDueno(...) que la
 * dirección sea del usuario del token (un cliente no puede tocar direcciones ajenas).
 */
package com.direccion.ms_direccion.controller;

import com.direccion.ms_direccion.model.Direccion;
import com.direccion.ms_direccion.security.Permisos;
import com.direccion.ms_direccion.service.DireccionService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/direcciones")
public class DireccionController {

    private final DireccionService direccionService;

    public DireccionController(DireccionService direccionService) {
        this.direccionService = direccionService;
    }

    @Operation(summary = "Listar todas las direcciones")
    // GET /api/v1/direcciones -> todas (solo ADMIN, ver SeguridadConfig).
    @GetMapping
    public List<Direccion> listarDirecciones() {
        return direccionService.listarDirecciones();
    }

    @Operation(summary = "Listar direcciones de un usuario")
    // GET /api/v1/direcciones/usuario/2 -> las direcciones del usuario 2.
    @GetMapping("/usuario/{usuarioId}")
    public List<Direccion> listarPorUsuario(@PathVariable Long usuarioId) {
        Permisos.verificarDueno(usuarioId); // solo tus propias direcciones
        return direccionService.listarPorUsuario(usuarioId);
    }

    @Operation(summary = "Buscar dirección por ID")
    @ApiResponse(responseCode = "200", description = "Dirección encontrada")
    @ApiResponse(responseCode = "404", description = "Dirección no encontrada")
    // GET /api/v1/direcciones/5 -> una dirección (si es tuya).
    @GetMapping("/{id}")
    public Direccion buscarDireccion(@PathVariable Long id) {
        Direccion direccion = direccionService.buscarDireccion(id);
        Permisos.verificarDueno(direccion.getUsuarioId()); // tiene que ser tuya (o ser ms_pedido)
        return direccion;
    }

    @Operation(summary = "Consultar dirección predeterminada de un usuario")
    // La dirección predeterminada de un usuario.
    @GetMapping("/usuario/{usuarioId}/predeterminada")
    public Direccion buscarPredeterminada(@PathVariable Long usuarioId) {
        Permisos.verificarDueno(usuarioId);
        return direccionService.buscarPredeterminada(usuarioId);
    }

    @Operation(summary = "Registrar una nueva dirección")
    @ApiResponse(responseCode = "201", description = "Dirección registrada")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    // POST /api/v1/direcciones -> crear (el id lo pone el servidor). Responde 201.
    @PostMapping
    public ResponseEntity<Direccion> crearDireccion(
            @Valid @RequestBody Direccion direccion) {

        Permisos.verificarDueno(direccion.getUsuarioId()); // no puedes crearle direcciones a otro

        Direccion nuevaDireccion = direccionService.crearDireccion(direccion);

        return ResponseEntity.status(HttpStatus.CREATED).body(nuevaDireccion);
    }

    @Operation(summary = "Actualizar una dirección")
    @ApiResponse(responseCode = "200", description = "Dirección actualizada")
    @ApiResponse(responseCode = "404", description = "Dirección no encontrada")
    // PUT /api/v1/direcciones/5 -> editar una dirección.
    @PutMapping("/{id}")
    public Direccion actualizarDireccion(
            @PathVariable Long id,
            @Valid @RequestBody Direccion direccion) {

        // Reviso la dirección que YA está guardada (no la que mandan), para que nadie
        // edite una dirección ajena. Cambiarle el dueño ya lo impide el service.
        Permisos.verificarDueno(direccionService.buscarDireccion(id).getUsuarioId());

        return direccionService.actualizarDireccion(id, direccion);
    }

    @Operation(summary = "Establecer una dirección como predeterminada")
    // Marca esta dirección como predeterminada (y desmarca las otras).
    @PatchMapping("/{id}/predeterminada")
    public Direccion establecerPredeterminada(@PathVariable Long id) {
        Permisos.verificarDueno(direccionService.buscarDireccion(id).getUsuarioId());
        return direccionService.establecerPredeterminada(id);
    }

    @Operation(summary = "Eliminar una dirección")
    @ApiResponse(responseCode = "204", description = "Dirección eliminada")
    @ApiResponse(responseCode = "404", description = "Dirección no encontrada")
    // Borra una dirección (si no está usada en algún pedido).
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarDireccion(@PathVariable Long id) {

        Permisos.verificarDueno(direccionService.buscarDireccion(id).getUsuarioId());
        direccionService.eliminarDireccion(id);

        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Verificar si un usuario tiene direcciones")
    @GetMapping("/usuario/{usuarioId}/existe")
    public boolean usuarioTieneDirecciones(
            @PathVariable Long usuarioId) {

        return direccionService.usuarioTieneDirecciones(usuarioId);
    }
}