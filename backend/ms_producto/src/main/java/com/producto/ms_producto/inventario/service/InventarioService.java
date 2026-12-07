/*
 * InventarioService.java — LAS REGLAS DEL STOCK
 *
 * - Cada producto tiene un solo inventario.
 * - El stock nunca puede quedar negativo.
 * - Cada vez que cambia el inventario, se copia el stock al Producto
 *   (así la tienda siempre muestra el número correcto).
 * - Al descontar se "bloquea" la fila (PESSIMISTIC_WRITE) para que dos compras
 *   al mismo tiempo no vendan la última unidad dos veces.
 */
package com.producto.ms_producto.inventario.service;

import com.producto.ms_producto.inventario.model.Inventario;
import com.producto.ms_producto.inventario.repository.InventarioRepository;
import com.producto.ms_producto.model.Producto;
import com.producto.ms_producto.repository.ProductoRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class InventarioService {

    private final InventarioRepository inventarioRepository;
    private final ProductoRepository productoRepository;

    public InventarioService(
            InventarioRepository inventarioRepository,
            ProductoRepository productoRepository) {
        this.inventarioRepository = inventarioRepository;
        this.productoRepository = productoRepository;
    }

    // Todos los inventarios.
    public List<Inventario> listarInventarios() {
        return inventarioRepository.findAll();
    }

    // Uno por id; si no existe, 404.
    public Inventario buscarInventario(Long id) {
        return inventarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inventario no encontrado con ID: " + id
                ));
    }

    // El inventario de un producto; si no existe, 404.
    public Inventario buscarPorProducto(Long productoId) {
        return inventarioRepository.findByProductoId(productoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inventario no encontrado para el producto: " + productoId
                ));
    }

    @Transactional
    // Crea el inventario de un producto (el producto debe existir y no tener uno ya).
    public Inventario crearInventario(Inventario inventario) {

        // El ID lo pone el servidor: el más alto que existe + 1
        if (inventario != null) {
            Long siguienteId = inventarioRepository.findTopByOrderByIdDesc()
                    .map(ultimo -> ultimo.getId() + 1)
                    .orElse(1L);
            inventario.setId(siguienteId);
        }

        validarInventario(inventario);

        if (inventarioRepository.existsByProductoId(inventario.getProductoId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El producto ya tiene un registro de inventario"
            );
        }

        Producto producto = buscarProducto(inventario.getProductoId());

        producto.setStock(inventario.getCantidadDisponible());

        productoRepository.save(producto);

        return inventarioRepository.save(inventario);
    }

    @Transactional
    // Cambia cantidad y stock mínimo, y copia el stock al producto.
    public Inventario actualizarInventario(Long id, Inventario datos) {

        validarInventario(datos);

        Inventario inventario = inventarioRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inventario no encontrado con ID: " + id
                ));

        if (!inventario.getId().equals(datos.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede cambiar el ID del inventario"
            );
        }

        if (!inventario.getProductoId().equals(datos.getProductoId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede cambiar el producto asociado al inventario"
            );
        }

        inventario = bloquearInventario(inventario.getProductoId());

        Producto producto = buscarProducto(inventario.getProductoId());

        inventario.setCantidadDisponible(datos.getCantidadDisponible());
        inventario.setStockMinimo(datos.getStockMinimo());

        producto.setStock(datos.getCantidadDisponible());

        productoRepository.save(producto);

        return inventarioRepository.save(inventario);
    }

    @Transactional
    // Suma unidades (pedido cancelado o reposición).
    public Inventario agregarStock(Long productoId, Integer cantidad) {

        validarCantidad(cantidad);

        Inventario inventario = bloquearInventario(productoId);
        Producto producto = buscarProducto(productoId);

        int nuevoStock;

        try {
            nuevoStock = Math.addExact(
                    inventario.getCantidadDisponible(),
                    cantidad
            );
        } catch (ArithmeticException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La cantidad supera el límite permitido"
            );
        }

        inventario.setCantidadDisponible(nuevoStock);
        producto.setStock(nuevoStock);

        productoRepository.save(producto);

        return inventarioRepository.save(inventario);
    }

    @Transactional
    // Resta unidades al comprar. Si no alcanza, error 409 "Stock insuficiente".
    public Inventario descontarStock(Long productoId, Integer cantidad) {

        validarCantidad(cantidad);

        Inventario inventario = bloquearInventario(productoId);
        Producto producto = buscarProducto(productoId);

        if (inventario.getCantidadDisponible() < cantidad) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Stock insuficiente para el producto: " + productoId
            );
        }

        int nuevoStock = inventario.getCantidadDisponible() - cantidad;

        inventario.setCantidadDisponible(nuevoStock);
        producto.setStock(nuevoStock);

        productoRepository.save(producto);

        return inventarioRepository.save(inventario);
    }

    // Los que tienen cantidad menor o igual a su stock mínimo.
    public List<Inventario> listarStockBajo() {
        return inventarioRepository.findAll()
                .stream()
                .filter(inventario ->
                        inventario.getCantidadDisponible()
                                <= inventario.getStockMinimo()
                )
                .toList();
    }

    @Transactional
    // Borra un inventario.
    public void eliminarInventario(Long id) {

        Inventario inventario = buscarInventario(id);

        if (productoRepository.existsById(inventario.getProductoId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar el inventario porque está asociado a un producto"
            );
        }

        inventarioRepository.delete(inventario);
    }

    // Trae el inventario "bloqueado" mientras dura la operación (evita ventas dobles).
    private Inventario bloquearInventario(Long productoId) {
        return inventarioRepository
                .findByProductoIdParaActualizar(productoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inventario no encontrado para el producto: " + productoId
                ));
    }

    // El producto debe existir para tener inventario.
    private Producto buscarProducto(Long productoId) {
        return productoRepository.findById(productoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + productoId
                ));
    }

    // Cantidad y stock mínimo no pueden ser negativos.
    private void validarInventario(Inventario inventario) {

        if (inventario == null ||
                inventario.getId() == null ||
                inventario.getId() <= 0 ||
                inventario.getProductoId() == null ||
                inventario.getProductoId() <= 0 ||
                inventario.getCantidadDisponible() == null ||
                inventario.getCantidadDisponible() < 0 ||
                inventario.getStockMinimo() == null ||
                inventario.getStockMinimo() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Los datos del inventario son inválidos"
            );
        }
    }

    // Lo que se suma o resta debe ser mayor a 0.
    private void validarCantidad(Integer cantidad) {

        if (cantidad == null || cantidad <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La cantidad debe ser mayor que cero"
            );
        }
    }
}