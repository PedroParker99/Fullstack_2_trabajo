/*
 * DireccionService.java — LAS REGLAS DE LAS DIRECCIONES
 *
 * - Antes de crear, pregunta a ms_usuario si el usuario existe.
 * - Si una dirección queda como predeterminada, desmarca las demás del usuario.
 * - No deja borrar una dirección que ya se usó en un pedido (le pregunta a ms_pedido).
 * Para hablar con los otros microservicios usa RestClient con token de servicio.
 */
package com.direccion.ms_direccion.service;

import com.direccion.ms_direccion.model.Direccion;
import com.direccion.ms_direccion.repository.DireccionRepository;
import com.direccion.ms_direccion.security.TokenServicioInterceptor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.HttpClientErrorException;

import java.util.List;

@Service
public class DireccionService {

    private final DireccionRepository direccionRepository;

    // Clientes para hablar con ms_pedido y ms_usuario.
    // Se arman en el constructor para agregarles el TokenServicioInterceptor,
    // que le pone un token de servicio a cada llamada (los otros servicios piden token).
    private final RestClient pedidoClient;
    private final RestClient usuarioClient;

    public DireccionService(DireccionRepository direccionRepository,
                            TokenServicioInterceptor tokenServicio) {
        this.direccionRepository = direccionRepository;

        this.pedidoClient = RestClient.builder()
                .baseUrl("http://localhost:8083")
                .requestInterceptor(tokenServicio)
                .build();
        this.usuarioClient = RestClient.builder()
                .baseUrl("http://localhost:8087")
                .requestInterceptor(tokenServicio)
                .build();
    }

    // Todas las direcciones (para el admin).
    public List<Direccion> listarDirecciones() {
        return direccionRepository.findAll();
    }

    public List<Direccion> listarPorUsuario(Long usuarioId) {
        return direccionRepository.findByUsuarioId(usuarioId);
    }

    // Comprueba si un usuario tiene direcciones registradas.
    public boolean usuarioTieneDirecciones(Long usuarioId) {
        return direccionRepository.existsByUsuarioId(usuarioId);
    }

    // Una dirección por id; si no existe, 404.
    public Direccion buscarDireccion(Long id) {
        return direccionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Dirección no encontrada con ID: " + id
                ));
    }

    public Direccion buscarPredeterminada(Long usuarioId) {
        return direccionRepository
                .findByUsuarioIdAndPredeterminadaTrue(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "El usuario no tiene una dirección predeterminada"
                ));
    }

    @Transactional
    public Direccion crearDireccion(Direccion direccion) {

        verificarUsuario(direccion.getUsuarioId());

        // Antes React mandaba el ID, y para calcularlo tenía que descargar las
        // direcciones de TODOS los usuarios. Ahora el ID lo pone el servidor:
        // el más alto que existe + 1 (si no hay ninguna, parte en 1).
        Long siguienteId = direccionRepository.findTopByOrderByIdDesc()
                .map(ultima -> ultima.getId() + 1)
                .orElse(1L);
        direccion.setId(siguienteId);

        if (!direccionRepository.existsByUsuarioId(direccion.getUsuarioId())) {
            direccion.setPredeterminada(true);
        } else if (Boolean.TRUE.equals(direccion.getPredeterminada())) {
            quitarPredeterminadas(direccion.getUsuarioId());
        } else {
            direccion.setPredeterminada(false);
        }

        return direccionRepository.save(direccion);
    }

    @Transactional
    // Cambia los datos de una dirección. El dueño (usuarioId) no se puede cambiar.
    public Direccion actualizarDireccion(Long id, Direccion datos) {

        Direccion direccion = buscarDireccion(id);

        if (datos.getUsuarioId() == null ||
                !direccion.getUsuarioId().equals(datos.getUsuarioId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede cambiar el usuario de una dirección"
            );
        }

        direccion.setCalle(datos.getCalle());
        direccion.setNumero(datos.getNumero());
        direccion.setDepartamento(datos.getDepartamento());
        direccion.setComuna(datos.getComuna());
        direccion.setCiudad(datos.getCiudad());
        direccion.setRegion(datos.getRegion());
        direccion.setReferencia(datos.getReferencia());

        if (Boolean.TRUE.equals(datos.getPredeterminada())) {
            quitarPredeterminadas(direccion.getUsuarioId());
            direccion.setPredeterminada(true);
        } else if (!Boolean.TRUE.equals(direccion.getPredeterminada())) {
            direccion.setPredeterminada(false);
        }

        return direccionRepository.save(direccion);
    }

    @Transactional
    // Deja esta como predeterminada y quita la marca a las demás del mismo usuario.
    public Direccion establecerPredeterminada(Long id) {

        Direccion direccion = buscarDireccion(id);

        quitarPredeterminadas(direccion.getUsuarioId());

        direccion.setPredeterminada(true);

        return direccionRepository.save(direccion);
    }

    @Transactional
    // Borra, pero primero revisa que ningún pedido use esta dirección.
    public void eliminarDireccion(Long id) {

        Direccion direccion = buscarDireccion(id);
    
        if (direccionTienePedidos(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar la dirección porque está asociada a uno o más pedidos"
            );
        }

        Long usuarioId = direccion.getUsuarioId();

        boolean eraPredeterminada =
                Boolean.TRUE.equals(direccion.getPredeterminada());

        direccionRepository.delete(direccion);
        direccionRepository.flush();

        if (eraPredeterminada) {

            List<Direccion> restantes =
                    direccionRepository.findByUsuarioId(usuarioId);

            if (!restantes.isEmpty()) {
                Direccion nuevaPrincipal = restantes.get(0);
                nuevaPrincipal.setPredeterminada(true);
                direccionRepository.save(nuevaPrincipal);
            }
        }
    }
    
    // Pregunta a ms_pedido: GET /api/v1/pedidos/direccion/{id}/existe.
    private boolean direccionTienePedidos(Long direccionId) {
        try {
            Boolean existe = pedidoClient.get()
                    .uri("/api/v1/pedidos/direccion/{direccionId}/existe", direccionId)
                    .retrieve()
                    .body(Boolean.class);

            return Boolean.TRUE.equals(existe);

        } catch (org.springframework.web.client.RestClientException e) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo verificar si la dirección tiene pedidos asociados",
                    e
            );
        }
    }
   
    // Pregunta a ms_usuario si el usuario existe (si no, no se puede crear la dirección).
    private void verificarUsuario(Long usuarioId) {
        if (usuarioId == null || usuarioId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El ID del usuario debe ser válido"
            );
        }

        try {
            usuarioClient.get()
                    .uri("/api/v1/usuarios/{id}", usuarioId)
                    .retrieve()
                    .toBodilessEntity();

        } catch (HttpClientErrorException.NotFound e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El usuario indicado no existe"
            );

        } catch (RestClientException e) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo verificar la existencia del usuario",
                    e
            );
        }
    }

    // Desmarca todas las direcciones predeterminadas del usuario.
    private void quitarPredeterminadas(Long usuarioId) {

        List<Direccion> direcciones =
                direccionRepository.findByUsuarioId(usuarioId);

        for (Direccion direccion : direcciones) {
            if (Boolean.TRUE.equals(direccion.getPredeterminada())) {
                direccion.setPredeterminada(false);
                direccionRepository.save(direccion);
            }
        }
    }
}