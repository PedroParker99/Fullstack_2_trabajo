/*
 * ProductoService.java — LAS REGLAS DE LOS PRODUCTOS
 *
 * Listar, buscar, crear (el id lo pone el servidor), actualizar y borrar productos.
 * Si un producto no existe, responde 404 con un mensaje claro.
 */
package com.producto.ms_producto.service;

import com.producto.ms_producto.model.Producto;
import com.producto.ms_producto.repository.ProductoRepository;
import com.producto.ms_producto.inventario.repository.InventarioRepository;
import com.producto.ms_producto.inventario.model.Inventario;
import com.producto.ms_producto.security.TokenServicioInterceptor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final InventarioRepository inventarioRepository;
    private final RestClient pedidoClient;

    public ProductoService(
            ProductoRepository productoRepository,
            InventarioRepository inventarioRepository,
            TokenServicioInterceptor tokenServicio) {

        this.productoRepository = productoRepository;
        this.inventarioRepository = inventarioRepository;

        this.pedidoClient = RestClient.builder()
                .baseUrl("http://localhost:8083")
                .requestInterceptor(tokenServicio)
                .build();
    }

    // Listar todos los productos.
    public List<Producto> listarProductos() {
        return productoRepository.findAll();
    }

    // Buscar producto por ID.
    public Producto buscarProducto(Long id) {

        return productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + id
                ));
    }

    // Crear producto con ID automático.
    public Producto guardarProducto(Producto producto) {

        producto.setId(null);

        return productoRepository.save(producto);
    }

    // Actualizar un producto existente.
    public Producto actualizarProducto(
            Long id, Producto datosProducto) {

        Producto producto = buscarProducto(id);

        producto.setNombre(datosProducto.getNombre());
        producto.setDescripcion(datosProducto.getDescripcion());
        producto.setPrecio(datosProducto.getPrecio());
        producto.setImagenUrl(datosProducto.getImagenUrl());
        producto.setCategoria(datosProducto.getCategoria());

        return productoRepository.save(producto);
    }

    // Consultar si el producto aparece en algún pedido.
    private boolean productoTienePedidos(Long productoId) {

        Boolean existe;

        try {

            existe = pedidoClient.get()
                    .uri(
                        "/api/v1/pedidos/producto/{id}/existe",
                        productoId
                    )
                    .retrieve()
                    .body(Boolean.class);

        } catch (RestClientException e) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo verificar el historial de pedidos",
                    e
            );
        }

        if (existe == null) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se recibió una respuesta válida de pedidos"
            );
        }

        return existe;
    }

    // Eliminar producto e inventario.
    @Transactional
    public void eliminarProducto(Long id) {

        Producto producto = buscarProducto(id);

        Optional<Inventario> inventario =
                inventarioRepository
                        .findByProductoIdParaActualizar(id);

        if (productoTienePedidos(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar el producto porque tiene pedidos asociados"
            );
        }

        if (inventario.isPresent()) {

            inventarioRepository.delete(inventario.get());
            inventarioRepository.flush();
        }

        productoRepository.delete(producto);
        productoRepository.flush();
    }
}