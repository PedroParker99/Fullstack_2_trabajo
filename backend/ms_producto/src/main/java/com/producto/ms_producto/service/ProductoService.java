package com.producto.ms_producto.service;

import com.producto.ms_producto.model.Producto;
import com.producto.ms_producto.repository.ProductoRepository;
import com.producto.ms_producto.inventario.repository.InventarioRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final InventarioRepository inventarioRepository;

    public ProductoService(
            ProductoRepository productoRepository,
            InventarioRepository inventarioRepository) {

        this.productoRepository = productoRepository;
        this.inventarioRepository = inventarioRepository;
    }

    public List<Producto> listarProductos() {
        return productoRepository.findAll();
    }

    public Producto buscarProducto(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + id
                ));
    }

    public Producto guardarProducto(Producto producto) {

        // Antes había que mandar el ID a mano. Ahora lo pone el servidor
        // (el más alto que existe + 1), igual que en usuarios y direcciones.
        Long siguienteId = productoRepository.findTopByOrderByIdDesc()
                .map(ultimo -> ultimo.getId() + 1)
                .orElse(1L);
        producto.setId(siguienteId);

        return productoRepository.save(producto);
    }

    public Producto actualizarProducto(Long id, Producto datosProducto) {

        Producto producto = buscarProducto(id);

        producto.setNombre(datosProducto.getNombre());
        producto.setDescripcion(datosProducto.getDescripcion());
        producto.setPrecio(datosProducto.getPrecio());
        producto.setImagenUrl(datosProducto.getImagenUrl());
        producto.setCategoria(datosProducto.getCategoria());

        return productoRepository.save(producto);
    }

    public void eliminarProducto(Long id) {

        Producto producto = buscarProducto(id);

        if (inventarioRepository.existsByProductoId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar el producto porque tiene un inventario asociado"
            );
        }

        productoRepository.delete(producto);
    }
}
