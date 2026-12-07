/*
 * FavoritoService.java — LAS REGLAS DE LOS FAVORITOS
 *
 * Lo principal: un usuario no puede marcar dos veces el mismo producto.
 */
package com.usuario.ms_usuario.favorito.service;

import com.usuario.ms_usuario.favorito.model.Favorito;
import com.usuario.ms_usuario.favorito.repository.FavoritoRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class FavoritoService {

    private final FavoritoRepository favoritoRepository;

    public FavoritoService(FavoritoRepository favoritoRepository) {
        this.favoritoRepository = favoritoRepository;
    }

    // Todos los favoritos.
    public List<Favorito> listarFavoritos() {
        return favoritoRepository.findAll();
    }

    // Los favoritos de una persona.
    public List<Favorito> listarPorUsuario(Long usuarioId) {
        return favoritoRepository.findByUsuarioId(usuarioId);
    }

    // Uno por id; si no existe, 404.
    public Favorito buscarFavorito(Long id) {
        return favoritoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Favorito no encontrado con ID: " + id
                ));
    }

    // Agrega un favorito si no estaba repetido (la fecha la pone @PrePersist en Favorito.java).
    public Favorito agregarFavorito(Favorito favorito) {

        if (favorito == null ||
                favorito.getUsuarioId() == null ||
                favorito.getProductoId() == null ||
                favorito.getUsuarioId() <= 0 ||
                favorito.getProductoId() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Los datos del favorito son inválidos"
            );
        }

        if (favoritoRepository.existsByUsuarioIdAndProductoId(
                favorito.getUsuarioId(),
                favorito.getProductoId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El producto ya está en los favoritos del usuario"
            );
        }

        favorito.setId(null);
        favorito.setFechaAgregado(null);

        return favoritoRepository.save(favorito);
    }

    // Borra un favorito por id.
    public void eliminarFavorito(Long id) {

        Favorito favorito = buscarFavorito(id);

        favoritoRepository.delete(favorito);
    }

    // Borra el favorito de ese usuario y ese producto.
    public void eliminarPorUsuarioYProducto(Long usuarioId, Long productoId) {

        Favorito favorito = favoritoRepository
                .findByUsuarioIdAndProductoId(usuarioId, productoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "El producto no está en los favoritos del usuario"
                ));

        favoritoRepository.delete(favorito);
    }
}