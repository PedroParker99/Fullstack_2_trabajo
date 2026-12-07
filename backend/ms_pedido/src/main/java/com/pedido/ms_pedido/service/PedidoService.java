/*
 * PedidoService.java — EL CORAZÓN DE LA TIENDA (CREAR, CANCELAR Y CAMBIAR PEDIDOS)
 *
 * Es el service más grande porque coordina a los otros 4 microservicios:
 *   ms_usuario   -> ¿existe el usuario?
 *   ms_direccion -> ¿existe la dirección y es de ese usuario?
 *   ms_producto  -> precio actual y stock; descontar o devolver stock.
 *   ms_cupon     -> validar el cupón y contar (o devolver) el uso.
 *
 * Crear un pedido, paso a paso:
 *   1. Validar usuario, dirección y que traiga productos.
 *   2. Revisar el stock y el precio REAL de cada producto (no se confía en el precio de React).
 *   3. Si hay cupón, validarlo y calcular el descuento.
 *   4. Descontar el stock, consumir el uso del cupón y guardar el pedido y sus detalles.
 *   5. Si algo falla a la mitad, se "compensa": se devuelve el stock y el cupón
 *      que ya se habían movido (como son bases distintas, no basta con @Transactional).
 *
 * Cancelar un pedido hace lo contrario: devuelve el stock y el uso del cupón.
 */
package com.pedido.ms_pedido.service;

import com.pedido.ms_pedido.model.DetallePedido;
import com.pedido.ms_pedido.model.Pedido;
import com.pedido.ms_pedido.repository.DetallePedidoRepository;
import com.pedido.ms_pedido.repository.PedidoRepository;
import com.pedido.ms_pedido.security.TokenServicioInterceptor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final TransactionTemplate transactionTemplate;

    // Clientes para hablar con los otros microservicios.
    // Antes se creaban con RestClient.create(url); ahora se arman en el constructor
    // para agregarles el TokenServicioInterceptor, que le pone un token de servicio
    // a cada llamada (los otros servicios ahora piden token).
    private final RestClient usuarioClient;
    private final RestClient productoClient;
    private final RestClient direccionClient;
    private final RestClient cuponClient;

    public PedidoService(PedidoRepository pedidoRepository,
                         DetallePedidoRepository detallePedidoRepository,
                         PlatformTransactionManager transactionManager,
                         TokenServicioInterceptor tokenServicio) {
        this.pedidoRepository = pedidoRepository;
        this.detallePedidoRepository = detallePedidoRepository;
        this.transactionTemplate = new TransactionTemplate(transactionManager);

        this.usuarioClient = crearCliente("http://localhost:8087", tokenServicio);
        this.productoClient = crearCliente("http://localhost:8081", tokenServicio);
        this.direccionClient = crearCliente("http://localhost:8086", tokenServicio);
        this.cuponClient = crearCliente("http://localhost:8088", tokenServicio);
    }

    // Arma un cliente que siempre manda el token de servicio
    private static RestClient crearCliente(String url, TokenServicioInterceptor tokenServicio) {
        return RestClient.builder()
                .baseUrl(url)
                .requestInterceptor(tokenServicio)
                .build();
    }

    // Estos "record" son la forma de las respuestas de los otros microservicios
    // (solo con los datos que necesito, no todos).
    private record ProductoResponse(Long id, String nombre, Integer precio, Integer stock) {}
    private record DireccionResponse(
            Long id,
            Long usuarioId,
            String calle,
            String numero,
            String departamento,
            String comuna,
            String ciudad,
            String region
    ) {}
    private record MovimientoStockRequest(Integer cantidad) {}

    private record CuponResponse(
            Long id,
            String codigo,
            BigDecimal descuento
    ) {}

    // Pregunta a ms_cupon si el código sirve y traduce sus errores a mensajes para React.
    private CuponResponse validarCupon(String codigo) {
        try {
            CuponResponse cupon = cuponClient.get()
                    .uri("/api/v1/cupones/validar/{codigo}", codigo.trim())
                    .retrieve()
                    .body(CuponResponse.class);

            if (cupon == null || cupon.id() == null ||
                    cupon.descuento() == null ||
                    cupon.descuento().compareTo(BigDecimal.ZERO) <= 0 ||
                    cupon.descuento().compareTo(BigDecimal.valueOf(100)) > 0) {
                throw error(HttpStatus.BAD_REQUEST, "El cupon no es valido");
            }

            return cupon;

        } catch (HttpClientErrorException.NotFound e) {
            throw error(HttpStatus.BAD_REQUEST, "El cupon no existe");

        } catch (HttpClientErrorException.BadRequest e) {
            throw error(HttpStatus.BAD_REQUEST, "El cupon no esta disponible");

        } catch (HttpClientErrorException.Conflict e) {
            throw error(HttpStatus.CONFLICT, "El cupon agoto sus usos");

        } catch (RestClientException e) {
            throw error(HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo verificar el cupon");
        }
    }

    // Atajo para crear errores con código HTTP + mensaje.
    private ResponseStatusException error(HttpStatus estado, String mensaje) {
        return new ResponseStatusException(estado, mensaje);
    }

    // consumir = true -> suma un uso; false -> lo devuelve.
    private CuponResponse moverUsoCupon(Long cuponId,
                                    String referenciaPedido,
                                    boolean consumir) {

        return ejecutarMovimientoCupon(cuponId, referenciaPedido,
                consumir ? "consumir" : "devolver");
        }

        private CuponResponse ejecutarMovimientoCupon(Long cuponId,
                                                    String referenciaPedido,
                                                    String accion) {

        try {
            return cuponClient.patch()
                    .uri("/api/v1/cupones/{id}/" + accion + "/{referencia}",
                            cuponId, referenciaPedido)
                    .retrieve()
                    .body(CuponResponse.class);

        } catch (HttpClientErrorException.NotFound e) {
            throw error(HttpStatus.BAD_REQUEST,
                    "El cupon o su referencia no existe");

        } catch (HttpClientErrorException.BadRequest e) {
            throw error(HttpStatus.BAD_REQUEST,
                    "El cupon no esta disponible");

        } catch (HttpClientErrorException.Conflict e) {
            throw error(HttpStatus.CONFLICT,
                    "No se pudo realizar el movimiento del cupon");

        } catch (RestClientException e) {
            throw error(HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo confirmar el movimiento del cupon");
        }
    }

    // Llama a ms_producto para descontar (comprar) o agregar (cancelar) stock.
    private void moverStock(Long productoId, Integer cantidad, boolean descontar) {
        String accion = descontar ? "descontar" : "agregar";

        try {
            productoClient.patch()
                    .uri("/api/v1/inventarios/producto/{id}/" + accion, productoId)
                    .body(new MovimientoStockRequest(cantidad))
                    .retrieve()
                    .toBodilessEntity();

        } catch (HttpClientErrorException.Conflict e) {
            throw error(HttpStatus.CONFLICT, "Stock insuficiente para el producto: " + productoId);

        } catch (HttpClientErrorException.NotFound e) {
            throw error(HttpStatus.BAD_REQUEST, "No existe inventario para el producto: " + productoId);

        } catch (RestClientException e) {
            e.printStackTrace();
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo confirmar el movimiento de stock del producto: " + productoId,
                    e
            );
        }
    }

    // Pregunta a ms_usuario si el usuario existe.
    private void verificarUsuario(Long usuarioId) {
        try {
            usuarioClient.get()
                    .uri("/api/v1/usuarios/{id}", usuarioId)
                    .retrieve()
                    .toBodilessEntity();

        } catch (HttpClientErrorException.NotFound e) {
            throw error(HttpStatus.BAD_REQUEST, "El usuario indicado no existe");

        } catch (RestClientException e) {
            e.printStackTrace();
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo verificar el usuario",
                    e
            );
        }

        }

        // Pregunta a ms_direccion por la dirección y revisa que sea del mismo usuario.
        private DireccionResponse verificarDireccion(Long direccionId, Long usuarioId) {
        if (direccionId == null || direccionId <= 0) {
            throw error(HttpStatus.BAD_REQUEST, "Debe indicar un ID de dirección válido");
        }

        DireccionResponse direccion;

        try {
            direccion = direccionClient.get()
                    .uri("/api/v1/direcciones/{id}", direccionId)
                    .retrieve()
                    .body(DireccionResponse.class);

        } catch (HttpClientErrorException.NotFound e) {
            throw error(HttpStatus.BAD_REQUEST, "La dirección indicada no existe");

        } catch (RestClientException e) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo verificar la dirección de entrega",
                    e
            );
        }

        if (direccion == null || direccion.usuarioId() == null ||
                !direccion.usuarioId().equals(usuarioId)) {
            throw error(HttpStatus.BAD_REQUEST, "La dirección no pertenece al usuario indicado");
        }

        return direccion;
    }

    // Pide a ms_producto el producto (nombre, precio y stock actual).
    private ProductoResponse obtenerProducto(Long productoId) {
        ProductoResponse producto;

        try {
            producto = productoClient.get()
                    .uri("/api/v1/productos/{id}", productoId)
                    .retrieve()
                    .body(ProductoResponse.class);

        } catch (HttpClientErrorException.NotFound e) {
            throw error(HttpStatus.BAD_REQUEST, "El producto con ID " + productoId + " no existe");

        } catch (RestClientException e) {
            e.printStackTrace();
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo verificar el producto",
                    e
            );
        }

        if (producto == null || producto.precio() == null || producto.precio() <= 0) {
            throw error(HttpStatus.BAD_REQUEST, "El producto no tiene un precio válido");
        }

        return producto;
    }

    // Si el mismo producto viene en 2 líneas, suma las cantidades (así se revisa bien el stock).
    private Map<Long, Integer> agruparCantidades(List<DetallePedido> detalles) {
        Map<Long, Integer> cantidades = new HashMap<>();

        for (DetallePedido detalle : detalles) {
            if (detalle == null || detalle.getProductoId() == null ||
                    detalle.getProductoId() <= 0 || detalle.getCantidad() == null ||
                    detalle.getCantidad() <= 0) {
                throw error(HttpStatus.BAD_REQUEST, "El producto y la cantidad deben ser válidos");
            }

            try {
                cantidades.merge(detalle.getProductoId(), detalle.getCantidad(), Math::addExact);
            } catch (ArithmeticException e) {
                throw error(HttpStatus.BAD_REQUEST, "La cantidad solicitada es demasiado grande");
            }
        }

        return cantidades;
    }

    // "Deshacer": si algo falló, devuelve (o vuelve a descontar) el stock que ya se había movido.
    private void compensarStock(Map<Long, Integer> cantidades,
                                List<Long> productos, boolean descontar) {
        boolean fallo = false;

        for (Long productoId : productos) {
            try {
                moverStock(productoId, cantidades.get(productoId), descontar);
            } catch (RuntimeException e) {
                e.printStackTrace();
                fallo = true;
            }
        }

        if (fallo) {
            throw error(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo completar la compensación del inventario. Revise el stock antes de reintentar."
            );
        }
    }

    // Todos los pedidos (admin).
    public List<Pedido> listarPedidos() {
        return pedidoRepository.findAll();
    }

    // Un pedido por id; si no existe, 404.
    public Pedido buscarPedido(Long id) {
        return pedidoRepository.findById(id)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "Pedido no encontrado con ID: " + id));
    }

    // Historial de compras de una persona.
    public List<Pedido> buscarPedidosPorUsuario(Long usuarioId) {
        return pedidoRepository.findByUsuarioId(usuarioId);
    }

    // Comprueba si una dirección está asociada a pedidos.
    public boolean direccionTienePedidos(Long direccionId) {
        return pedidoRepository.existsByDireccionId(direccionId);
    }

    public boolean usuarioTienePedidos(Long usuarioId) {
        return pedidoRepository.existsByUsuarioId(usuarioId);
    }

    // Comprueba si un producto está asociado a pedidos.
    @Transactional(readOnly = true)
    public boolean productoTienePedidos(Long productoId) {

        if (productoId == null || productoId <= 0) {
            throw error(
                    HttpStatus.BAD_REQUEST,
                    "El ID del producto debe ser válido"
            );
        }

        return detallePedidoRepository.existsByProductoId(productoId);
    }

    // Productos de un pedido.
    public List<DetallePedido> listarDetalles(Long pedidoId) {
        buscarPedido(pedidoId);
        return detallePedidoRepository.findByPedidoId(pedidoId);
    }

    // Crear un pedido: ver los 5 pasos explicados arriba en el comentario del archivo.
    public Pedido crearPedido(Pedido pedido, List<DetallePedido> detalles) {
        if (pedido == null || pedido.getUsuarioId() == null || pedido.getUsuarioId() <= 0) {
            throw error(HttpStatus.BAD_REQUEST, "Debe indicar un usuario válido");
        }

        verificarUsuario(pedido.getUsuarioId());

        DireccionResponse direccion = verificarDireccion(
                pedido.getDireccionId(),
                pedido.getUsuarioId()
        );

        String direccionCompleta = direccion.calle() + " " + direccion.numero();

        if (direccion.departamento() != null && !direccion.departamento().isBlank()) {
            direccionCompleta += ", " + direccion.departamento();
        }

        direccionCompleta += ", " + direccion.comuna()
                + ", " + direccion.ciudad()
                + ", " + direccion.region();

        pedido.setDireccionEntrega(direccionCompleta);

        if (detalles == null || detalles.isEmpty()) {
            throw error(HttpStatus.BAD_REQUEST, "El pedido debe contener al menos un producto");
        }

        Map<Long, Integer> cantidades = agruparCantidades(detalles);
        Map<Long, ProductoResponse> productos = new HashMap<>();
        BigDecimal total = BigDecimal.ZERO;

        for (DetallePedido detalle : detalles) {
            Long productoId = detalle.getProductoId();
            ProductoResponse producto = productos.computeIfAbsent(productoId, this::obtenerProducto);

            if (producto.stock() == null || producto.stock() < cantidades.get(productoId)) {
                throw error(HttpStatus.CONFLICT, "Stock insuficiente para el producto: " + productoId);
            }

            BigDecimal precio = BigDecimal.valueOf(producto.precio());
            detalle.setPrecioUnitario(precio);
            detalle.setSubtotal(precio.multiply(BigDecimal.valueOf(detalle.getCantidad())));
            total = total.add(detalle.getSubtotal());
        }

        pedido.setId(null);
        pedido.setFechaPedido(LocalDateTime.now());
        pedido.setEstado("PENDIENTE");
        pedido.setSubtotal(total);
        pedido.setDescuento(BigDecimal.ZERO);
        pedido.setCuponId(null);
        pedido.setReferenciaCupon(null);

        if (pedido.getCodigoCupon() != null &&
                !pedido.getCodigoCupon().isBlank()) {

            CuponResponse cupon = validarCupon(pedido.getCodigoCupon());

            BigDecimal descuento = total
                    .multiply(cupon.descuento())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            pedido.setCuponId(cupon.id());
            pedido.setReferenciaCupon(UUID.randomUUID().toString());
            pedido.setCodigoCupon(cupon.codigo());
            pedido.setDescuento(descuento);
            pedido.setTotal(total.subtract(descuento));

        } else {
            pedido.setCodigoCupon(null);
            pedido.setTotal(total);
        }

        List<Long> descontados = new ArrayList<>();
        boolean cuponConsumido = false;

        try {
            for (Map.Entry<Long, Integer> entrada : cantidades.entrySet()) {
                moverStock(entrada.getKey(), entrada.getValue(), true);
                descontados.add(entrada.getKey());
            }

            if (pedido.getCuponId() != null) {
                CuponResponse cupon = moverUsoCupon(pedido.getCuponId(), pedido.getReferenciaCupon(), true);
                cuponConsumido = true;

                BigDecimal descuento = pedido.getSubtotal()
                        .multiply(cupon.descuento())
                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

                pedido.setCodigoCupon(cupon.codigo());
                pedido.setDescuento(descuento);
                pedido.setTotal(pedido.getSubtotal().subtract(descuento));
            }

            return transactionTemplate.execute(status -> {
                Pedido nuevo = pedidoRepository.saveAndFlush(pedido);

                for (DetallePedido detalle : detalles) {
                    detalle.setId(null);
                    detalle.setPedidoId(nuevo.getId());
                }

                detallePedidoRepository.saveAllAndFlush(detalles);
                return nuevo;
            });

        } catch (RuntimeException e) {
            try {
                if (cuponConsumido) {
                    moverUsoCupon(pedido.getCuponId(), pedido.getReferenciaCupon(), false);
                }
            } finally {
                compensarStock(cantidades, descontados, false);
            }

            throw e;
        }
        }

    @Transactional
    // Cambiar el estado. Reglas: un CANCELADO ya no cambia, y no se puede cancelar
    // algo ENVIADO o ENTREGADO. Si se cancela, se devuelven el stock y el cupón.
    public Pedido actualizarEstado(Long id, String estado) {
        List<String> estados = List.of(
                "PENDIENTE", "CONFIRMADO", "EN_PREPARACION",
                "ENVIADO", "ENTREGADO", "CANCELADO"
        );

        if (estado == null || !estados.contains(estado)) {
            throw error(HttpStatus.BAD_REQUEST, "Estado de pedido inválido");
        }

        Pedido pedido = pedidoRepository.buscarParaActualizar(id)
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Pedido no encontrado con ID: " + id
                ));
        String actual = pedido.getEstado();

        if ("CANCELADO".equals(actual)) {
            throw error(HttpStatus.CONFLICT, "Un pedido cancelado no puede cambiar de estado");
        }

        if (estado.equals(actual)) {
            return pedido;
        }

        if ("CANCELADO".equals(estado)) {
            if ("ENVIADO".equals(actual) || "ENTREGADO".equals(actual)) {
                throw error(HttpStatus.CONFLICT, "No se puede cancelar un pedido enviado o entregado");
            }

            Map<Long, Integer> cantidades = agruparCantidades(
                    detallePedidoRepository.findByPedidoId(id)
            );

            List<Long> devueltos = new ArrayList<>();
            boolean cuponDevuelto = false;

            try {
                for (Map.Entry<Long, Integer> entrada : cantidades.entrySet()) {
                    moverStock(entrada.getKey(), entrada.getValue(), false);
                    devueltos.add(entrada.getKey());
                }

                if (pedido.getCuponId() != null) {
                    moverUsoCupon(pedido.getCuponId(),
                            pedido.getReferenciaCupon(), false);
                    cuponDevuelto = true;
                }

                pedido.setEstado("CANCELADO");
                return pedidoRepository.saveAndFlush(pedido);

            } catch (RuntimeException e) {
                try {
                    if (cuponDevuelto) {
                        ejecutarMovimientoCupon(
                                pedido.getCuponId(),
                                pedido.getReferenciaCupon(),
                                "restaurar");
                    }
                } finally {
                    compensarStock(cantidades, devueltos, true);
                }

                throw e;
            }
            }

        pedido.setEstado(estado);
        return pedidoRepository.save(pedido);
    }

    @Transactional
    // Borra un pedido, pero solo si antes fue cancelado.
    public void eliminarPedido(Long id) {
        Pedido pedido = buscarPedido(id);

        if (!"CANCELADO".equals(pedido.getEstado())) {
            throw error(HttpStatus.CONFLICT, "Debe cancelar el pedido antes de eliminarlo");
        }

        detallePedidoRepository.deleteByPedidoId(id);
        pedidoRepository.deleteById(id);
    }
}