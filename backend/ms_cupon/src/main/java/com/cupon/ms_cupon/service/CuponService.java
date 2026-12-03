package com.cupon.ms_cupon.service;

import com.cupon.ms_cupon.model.Cupon;
import com.cupon.ms_cupon.model.UsoCupon;
import com.cupon.ms_cupon.repository.CuponRepository;
import com.cupon.ms_cupon.repository.UsoCuponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CuponService {

    private final CuponRepository cuponRepository;
    private final UsoCuponRepository usoCuponRepository;

    public List<Cupon> listar() {
        return cuponRepository.findAll();
    }

    public Cupon buscarPorId(Long id) {
        return cuponRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cupon no encontrado"));
    }

    private Cupon buscarParaActualizar(Long id) {
        return cuponRepository.buscarParaActualizar(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cupon no encontrado"));
    }

    @Transactional
    public Cupon crear(Cupon cupon) {

        // El ID lo pone el servidor: el más alto que existe + 1
        Long siguienteId = cuponRepository.findTopByOrderByIdDesc()
                .map(ultimo -> ultimo.getId() + 1)
                .orElse(1L);
        cupon.setId(siguienteId);

        cupon.setCodigo(cupon.getCodigo().trim().toUpperCase(Locale.ROOT));

        if (cuponRepository.existsByCodigoIgnoreCase(cupon.getCodigo())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "El codigo ya existe");
        }

        cupon.setUsosActuales(0);

        validarDatos(cupon);

        return cuponRepository.save(cupon);
    }

    @Transactional
    public Cupon actualizar(Long id, Cupon datos) {

        Cupon cupon = buscarParaActualizar(id);

        String codigo = datos.getCodigo().trim().toUpperCase(Locale.ROOT);

        cuponRepository.findByCodigoIgnoreCase(codigo)
                .ifPresent(existente -> {
                    if (!existente.getId().equals(id)) {
                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT, "El codigo ya existe");
                    }
                });

        cupon.setCodigo(codigo);
        cupon.setDescripcion(datos.getDescripcion());
        cupon.setDescuento(datos.getDescuento());
        cupon.setFechaInicio(datos.getFechaInicio());
        cupon.setFechaVencimiento(datos.getFechaVencimiento());
        cupon.setLimiteUsos(datos.getLimiteUsos());
        cupon.setActivo(datos.getActivo());

        validarDatos(cupon);

        return cuponRepository.save(cupon);
    }

    public Cupon validarCupon(String codigo) {

        Cupon cupon = cuponRepository
                .findByCodigoIgnoreCase(codigo.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cupon no encontrado"));

        validarDisponibilidad(cupon);

        return cupon;
    }

    @Transactional
    public Cupon consumirUso(Long id, String referenciaPedido) {

        String referencia = validarReferencia(referenciaPedido);

        Cupon cupon = buscarParaActualizar(id);

        UsoCupon existente = usoCuponRepository
                .findByReferenciaPedido(referencia)
                .orElse(null);

        if (existente != null) {

            if (!existente.getCupon().getId().equals(id)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "La compra ya tiene otro cupon asociado");
            }

            if ("CONSUMIDO".equals(existente.getEstado())) {
                return cupon;
            }

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El uso de este cupon ya fue devuelto");
        }

        validarDisponibilidad(cupon);

        UsoCupon uso = new UsoCupon();
        uso.setCupon(cupon);
        uso.setReferenciaPedido(referencia);
        uso.setEstado("CONSUMIDO");

        cupon.setUsosActuales(cupon.getUsosActuales() + 1);

        usoCuponRepository.save(uso);

        return cuponRepository.save(cupon);
    }

    @Transactional
    public Cupon devolverUso(Long id, String referenciaPedido) {

        String referencia = validarReferencia(referenciaPedido);

        Cupon cupon = buscarParaActualizar(id);

        UsoCupon uso = usoCuponRepository
                .findByReferenciaPedido(referencia)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No existe un uso asociado a esta compra"));

        if (!uso.getCupon().getId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El cupon no corresponde a esta compra");
        }

        if ("DEVUELTO".equals(uso.getEstado())) {
            return cupon;
        }

        if (!"CONSUMIDO".equals(uso.getEstado())
                || cupon.getUsosActuales() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No existen usos validos para devolver");
        }

        uso.setEstado("DEVUELTO");

        cupon.setUsosActuales(cupon.getUsosActuales() - 1);

        usoCuponRepository.save(uso);

        return cuponRepository.save(cupon);
    }

    @Transactional
    public Cupon restaurarUso(Long id, String referenciaPedido) {

        String referencia = validarReferencia(referenciaPedido);

        Cupon cupon = buscarParaActualizar(id);

        UsoCupon uso = usoCuponRepository
                .findByReferenciaPedido(referencia)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No existe un uso asociado a esta compra"));

        if (!uso.getCupon().getId().equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El cupon no corresponde a esta compra");
        }

        if ("CONSUMIDO".equals(uso.getEstado())) {
            return cupon;
        }

        if (!"DEVUELTO".equals(uso.getEstado())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El estado del uso no es valido");
        }

        uso.setEstado("CONSUMIDO");

        cupon.setUsosActuales(cupon.getUsosActuales() + 1);

        usoCuponRepository.save(uso);

        return cuponRepository.save(cupon);
    }

    @Transactional
    public void eliminar(Long id) {

        Cupon cupon = buscarParaActualizar(id);

        if (cupon.getUsosActuales() > 0 ||
                usoCuponRepository.existsByCuponId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar un cupon con historial de uso");
        }

        cuponRepository.delete(cupon);
    }

    private String validarReferencia(String referencia) {

        if (referencia == null || referencia.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La referencia del pedido es obligatoria");
        }

        try {
            return UUID.fromString(referencia.trim()).toString();

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La referencia del pedido no es valida");
        }
    }

    private void validarDisponibilidad(Cupon cupon) {

        LocalDate hoy = LocalDate.now();

        if (!cupon.getActivo()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "El cupon esta desactivado");
        }

        if (hoy.isBefore(cupon.getFechaInicio())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "El cupon aun no esta vigente");
        }

        if (hoy.isAfter(cupon.getFechaVencimiento())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "El cupon esta vencido");
        }

        if (cupon.getUsosActuales() >= cupon.getLimiteUsos()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "El cupon agoto sus usos");
        }
    }

    private void validarDatos(Cupon cupon) {

        if (cupon.getFechaVencimiento().isBefore(cupon.getFechaInicio())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Las fechas del cupon no son validas");
        }

        if (cupon.getLimiteUsos() < cupon.getUsosActuales()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "El limite es menor a los usos actuales");
        }
    }
}