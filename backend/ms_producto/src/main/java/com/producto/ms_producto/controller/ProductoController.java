/*
 * ProductoController.java — LAS RUTAS DE ms_producto (/api/v1/productos)
 *
 * Ver productos es público; crear, editar y borrar es solo para ADMIN (SeguridadConfig).
 */
package com.producto.ms_producto.controller;

import com.producto.ms_producto.model.Producto;
import com.producto.ms_producto.service.ProductoService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

@RestController
@RequestMapping("/api/v1/productos")
// (Saqué el @CrossOrigin("*") que había aquí: ahora el CORS lo maneja CorsConfig,
//  y "*" dejaba que CUALQUIER página llamara a la API.)
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    // GET /api/v1/productos -> el catálogo completo (lo usa toda la tienda).
    @GetMapping
    public List<Producto> listarProductos() {
        return productoService.listarProductos();
    }

    @Operation(summary = "Buscar un producto por su ID")
    @ApiResponse(responseCode = "200", description = "Producto encontrado")
    @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    // GET /api/v1/productos/5 -> un producto.
    @GetMapping("/{id}")
    public Producto buscarProducto(@PathVariable Long id) {
        return productoService.buscarProducto(id);
    }

    // POST /api/v1/productos -> crear producto (admin). Responde 201.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Producto guardarProducto(@Valid @RequestBody Producto producto) {
        return productoService.guardarProducto(producto);
    }

    // PUT /api/v1/productos/5 -> editar producto (admin).
    @PutMapping("/{id}")
    public Producto actualizarProducto(
            @PathVariable Long id,
            @Valid @RequestBody Producto producto) {

        return productoService.actualizarProducto(id, producto);
    }

    // DELETE /api/v1/productos/5 -> borrar producto (admin). Responde 204.
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminarProducto(@PathVariable Long id) {
        productoService.eliminarProducto(id);
    }
}