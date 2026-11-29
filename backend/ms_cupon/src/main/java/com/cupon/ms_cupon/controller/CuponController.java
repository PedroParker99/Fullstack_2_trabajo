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
@RequestMapping("/api/cupones")
@RequiredArgsConstructor
public class CuponController {

    private final CuponService cuponService;

    @GetMapping
    public List<Cupon> listar() {
        return cuponService.listar();
    }

    @GetMapping("/{id}")
    public Cupon buscarPorId(@PathVariable Long id) {
        return cuponService.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<Cupon> crear(@Valid @RequestBody Cupon cupon) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cuponService.crear(cupon));
    }

    @PutMapping("/{id}")
    public Cupon actualizar(@PathVariable Long id,
                            @Valid @RequestBody Cupon cupon) {
        return cuponService.actualizar(id, cupon);
    }

    @GetMapping("/validar/{codigo}")
    public Cupon validarCupon(@PathVariable String codigo) {
        return cuponService.validarCupon(codigo);
    }

    @PatchMapping("/{id}/consumir/{referenciaPedido}")
    public Cupon consumirUso(@PathVariable Long id,
                             @PathVariable String referenciaPedido) {
        return cuponService.consumirUso(id, referenciaPedido);
    }

    @PatchMapping("/{id}/devolver/{referenciaPedido}")
    public Cupon devolverUso(@PathVariable Long id,
                             @PathVariable String referenciaPedido) {
        return cuponService.devolverUso(id, referenciaPedido);
    }

    @PatchMapping("/{id}/restaurar/{referenciaPedido}")
    public Cupon restaurarUso(@PathVariable Long id,
                            @PathVariable String referenciaPedido) {
        return cuponService.restaurarUso(id, referenciaPedido);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        cuponService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}