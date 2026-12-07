/*
 * CuponController.java — LAS RUTAS (ENDPOINTS) DE ms_cupon
 *
 * Un controller recibe las peticiones HTTP y se las pasa al service.
 * No tiene lógica de negocio: solo "atiende la puerta".
 * Todas las rutas empiezan con /api/v1/cupones (por @RequestMapping).
 * @RestController = las respuestas se devuelven como JSON automáticamente.
 */
package com.cupon.ms_cupon.controller;

import com.cupon.ms_cupon.model.Cupon;
import com.cupon.ms_cupon.service.CuponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cupones")
@RequiredArgsConstructor
public class CuponController {

    private final CuponService cuponService;

    // GET /api/v1/cupones -> lista todos los cupones (admin).
    @GetMapping
    public List<Cupon> listar() {
        return cuponService.listar();
    }

    // GET /api/v1/cupones/5 -> un cupón por su id. @PathVariable toma el 5 de la URL.
    @GetMapping("/{id}")
    public Cupon buscarPorId(@PathVariable Long id) {
        return cuponService.buscarPorId(id);
    }

    // POST /api/v1/cupones -> crea un cupón. @Valid revisa las validaciones de Cupon.java.
    // Responde 201 (Created) en vez de 200.
    @PostMapping
    public ResponseEntity<Cupon> crear(@Valid @RequestBody Cupon cupon) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cuponService.crear(cupon));
    }

    // PUT /api/v1/cupones/5 -> actualiza un cupón (el admin lo usa para activar/desactivar).
    @PutMapping("/{id}")
    public Cupon actualizar(@PathVariable Long id,
                            @Valid @RequestBody Cupon cupon) {
        return cuponService.actualizar(id, cupon);
    }

    // GET /api/v1/cupones/validar/FIESTA20 -> revisa si el cupón se puede usar HOY.
    // Lo usan el checkout (para mostrar el descuento) y ms_pedido (al crear el pedido).
    @GetMapping("/validar/{codigo}")
    public Cupon validarCupon(@PathVariable String codigo) {
        return cuponService.validarCupon(codigo);
    }

    // Suma 1 uso al cupón (lo llama ms_pedido al crear un pedido con cupón).
    @PatchMapping("/{id}/consumir/{referenciaPedido}")
    public Cupon consumirUso(@PathVariable Long id,
                             @PathVariable String referenciaPedido) {
        return cuponService.consumirUso(id, referenciaPedido);
    }

    // Resta 1 uso (lo llama ms_pedido cuando el pedido se cancela o falla).
    @PatchMapping("/{id}/devolver/{referenciaPedido}")
    public Cupon devolverUso(@PathVariable Long id,
                             @PathVariable String referenciaPedido) {
        return cuponService.devolverUso(id, referenciaPedido);
    }

    // Vuelve a contar un uso que se había devuelto (para deshacer una devolución si algo falla).
    @PatchMapping("/{id}/restaurar/{referenciaPedido}")
    public Cupon restaurarUso(@PathVariable Long id,
                            @PathVariable String referenciaPedido) {
        return cuponService.restaurarUso(id, referenciaPedido);
    }

    // Borra un cupón, solo si nunca se ha usado. Responde 204 (sin contenido).
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        cuponService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}