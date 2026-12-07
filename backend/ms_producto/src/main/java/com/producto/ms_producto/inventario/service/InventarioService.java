/*
 * InventarioService.java — LAS REGLAS DEL STOCK
 *
 * - Cada producto tiene un solo inventario.
 * - MySQL genera automáticamente el ID del inventario.
 * - El stock nunca puede quedar negativo.
 * - Cada movimiento actualiza también el stock del producto.
 * - Se utiliza bloqueo PESSIMISTIC_WRITE para controlar
 *   movimientos de stock simultáneos.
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

    // Buscar inventario por ID.
    public Inventario buscarInventario(Long id) {

        return inventarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inventario no encontrado con ID: " + id
                ));
    }

    // Buscar inventario por producto.
    public Inventario buscarPorProducto(Long productoId) {

        return inventarioRepository.findByProductoId(productoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inventario no encontrado para el producto: "
                                + productoId
                ));
    }

    // Crear inventario con ID generado automáticamente.
    @Transactional
    public Inventario crearInventario(Inventario inventario) {

        validarInventario(inventario);

        // MySQL genera el identificador.
        inventario.setId(null);

        if (inventarioRepository.existsByProductoId(
                inventario.getProductoId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El producto ya tiene un registro de inventario"
            );
        }

        Producto producto = buscarProducto(
                inventario.getProductoId()
        );

        producto.setStock(
                inventario.getCantidadDisponible()
        );

        productoRepository.save(producto);

        return inventarioRepository.save(inventario);
    }

    // Actualizar cantidad disponible y stock mínimo.
    @Transactional
    public Inventario actualizarInventario(
            Long id, Inventario datos) {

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

        if (!inventario.getProductoId().equals(
                datos.getProductoId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede cambiar el producto asociado al inventario"
            );
        }

        inventario = bloquearInventario(
                inventario.getProductoId()
        );

        Producto producto = buscarProducto(
                inventario.getProductoId()
        );

        inventario.setCantidadDisponible(
                datos.getCantidadDisponible()
        );

        inventario.setStockMinimo(
                datos.getStockMinimo()
        );

        producto.setStock(
                datos.getCantidadDisponible()
        );

        productoRepository.save(producto);

        return inventarioRepository.save(inventario);
    }

    // Agregar unidades al inventario.
    @Transactional
    public Inventario agregarStock(
            Long productoId, Integer cantidad) {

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

    // Descontar unidades al realizar una compra.
    @Transactional
    public Inventario descontarStock(
            Long productoId, Integer cantidad) {

        validarCantidad(cantidad);

        Inventario inventario = bloquearInventario(productoId);
        Producto producto = buscarProducto(productoId);

        if (inventario.getCantidadDisponible() < cantidad) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Stock insuficiente para el producto: " + productoId
            );
        }

        int nuevoStock =
                inventario.getCantidadDisponible() - cantidad;

        inventario.setCantidadDisponible(nuevoStock);
        producto.setStock(nuevoStock);

        productoRepository.save(producto);

        return inventarioRepository.save(inventario);
    }

    // Listar inventarios con stock bajo.
    public List<Inventario> listarStockBajo() {

        return inventarioRepository.findAll()
                .stream()
                .filter(inventario ->
                        inventario.getCantidadDisponible()
                                <= inventario.getStockMinimo()
                )
                .toList();
    }

    // Eliminar inventarios sin producto asociado.
    @Transactional
    public void eliminarInventario(Long id) {

        Inventario inventario = buscarInventario(id);

        if (productoRepository.existsById(
                inventario.getProductoId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar el inventario porque está asociado a un producto"
            );
        }

        inventarioRepository.delete(inventario);
    }

    // Bloquear inventario durante un movimiento de stock.
    private Inventario bloquearInventario(Long productoId) {

        return inventarioRepository
                .findByProductoIdParaActualizar(productoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inventario no encontrado para el producto: "
                                + productoId
                ));
    }

    // Verificar que el producto exista.
    private Producto buscarProducto(Long productoId) {

        return productoRepository.findById(productoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + productoId
                ));
    }

    // Validar los datos del inventario.
    private void validarInventario(Inventario inventario) {

        if (inventario == null ||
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

    // Validar cantidades de los movimientos de stock.
    private void validarCantidad(Integer cantidad) {

        if (cantidad == null || cantidad <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La cantidad debe ser mayor que cero"
            );
        }
    }
}