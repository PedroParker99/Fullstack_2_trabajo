/*
 * FavoritoController.java — LAS RUTAS DE FAVORITOS (/api/v1/favoritos)
 *
 * Con Permisos se revisa que cada cliente solo vea, agregue o borre SUS favoritos.
 */
package com.usuario.ms_usuario.favorito.controller;

import com.usuario.ms_usuario.favorito.model.Favorito;
import com.usuario.ms_usuario.favorito.service.FavoritoService;
import com.usuario.ms_usuario.security.Permisos;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/favoritos")
public class FavoritoController {

    private final FavoritoService favoritoService;

    public FavoritoController(FavoritoService favoritoService) {
        this.favoritoService = favoritoService;
    }

    @Operation(summary = "Listar todos los favoritos")
    // Todos los favoritos (solo ADMIN).
    @GetMapping
    public List<Favorito> listarFavoritos() {
        return favoritoService.listarFavoritos();
    }

    @Operation(summary = "Listar favoritos de un usuario")
    // Los favoritos de un usuario.
    @GetMapping("/usuario/{usuarioId}")
    public List<Favorito> listarPorUsuario(@PathVariable Long usuarioId) {
        Permisos.verificarDueno(usuarioId); // solo tus propios favoritos
        return favoritoService.listarPorUsuario(usuarioId);
    }

    @Operation(summary = "Buscar favorito por ID")
    @ApiResponse(responseCode = "200", description = "Favorito encontrado")
    @ApiResponse(responseCode = "404", description = "Favorito no encontrado")
    // Un favorito por id.
    @GetMapping("/{id}")
    public Favorito buscarFavorito(@PathVariable Long id) {
        Favorito favorito = favoritoService.buscarFavorito(id);
        Permisos.verificarDueno(favorito.getUsuarioId()); // tiene que ser tuyo
        return favorito;
    }

    @Operation(summary = "Agregar producto a favoritos")
    @ApiResponse(responseCode = "201", description = "Favorito agregado")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    @ApiResponse(responseCode = "409", description = "El producto ya está en favoritos")
    // Agregar un favorito. Responde 201.
    @PostMapping
    public ResponseEntity<Favorito> agregarFavorito(
            @Valid @RequestBody Favorito favorito) {

        Permisos.verificarDueno(favorito.getUsuarioId()); // no puedes agregarle favoritos a otro

        Favorito nuevoFavorito = favoritoService.agregarFavorito(favorito);

        return ResponseEntity.status(HttpStatus.CREATED).body(nuevoFavorito);
    }

    @Operation(summary = "Eliminar favorito por ID")
    @ApiResponse(responseCode = "204", description = "Favorito eliminado")
    @ApiResponse(responseCode = "404", description = "Favorito no encontrado")
    // Borrar un favorito por su id.
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarFavorito(@PathVariable Long id) {

        // Primero reviso que el favorito sea tuyo antes de borrarlo
        Permisos.verificarDueno(favoritoService.buscarFavorito(id).getUsuarioId());
        favoritoService.eliminarFavorito(id);

        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Eliminar un producto de los favoritos de un usuario")
    @ApiResponse(responseCode = "204", description = "Producto eliminado de favoritos")
    @ApiResponse(responseCode = "404", description = "El producto no está en favoritos")
    // Borrar un favorito sabiendo el usuario y el producto (más cómodo desde la tienda).
    @DeleteMapping("/usuario/{usuarioId}/producto/{productoId}")
    public ResponseEntity<Void> eliminarPorUsuarioYProducto(
            @PathVariable Long usuarioId,
            @PathVariable Long productoId) {

        Permisos.verificarDueno(usuarioId); // solo tus propios favoritos
        favoritoService.eliminarPorUsuarioYProducto(usuarioId, productoId);

        return ResponseEntity.noContent().build();
    }
}