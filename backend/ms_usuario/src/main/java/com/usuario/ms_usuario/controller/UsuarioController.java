/*
 * UsuarioController.java — LAS RUTAS DE ms_usuario (/api/v1/usuarios)
 *
 * Registro y login son públicos. Lo demás necesita token, y con Permisos
 * se revisa que un cliente solo vea o edite SU propia cuenta.
 */
package com.usuario.ms_usuario.controller;

import com.usuario.ms_usuario.model.Usuario;
import com.usuario.ms_usuario.service.UsuarioService;
import com.usuario.ms_usuario.dto.LoginRequest;
import com.usuario.ms_usuario.dto.LoginResponse;
import com.usuario.ms_usuario.dto.RenovarTokenRequest;
import com.usuario.ms_usuario.security.Permisos;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(
            UsuarioService usuarioService) {

        this.usuarioService = usuarioService;
    }

    // LISTAR USUARIOS.

    @Operation(summary = "Listar todos los usuarios")
    @GetMapping
    public List<Usuario> listarUsuarios() {

        return usuarioService.listarUsuarios();
    }

    // BUSCAR USUARIO.

    @Operation(summary = "Buscar un usuario por su ID")
    @ApiResponse(
            responseCode = "200",
            description = "Usuario encontrado"
    )
    @ApiResponse(
            responseCode = "404",
            description = "Usuario no encontrado"
    )
    @GetMapping("/{id}")
    public Usuario buscarUsuario(
            @PathVariable Long id) {

        Permisos.verificarDueno(id);

        return usuarioService.buscarUsuario(id);
    }

    // REGISTRO PÚBLICO.

    @Operation(summary = "Registrar una cuenta de cliente")
    @ApiResponse(
            responseCode = "201",
            description = "Cliente registrado"
    )
    @PostMapping
    public ResponseEntity<Usuario> crearUsuario(
            @Valid @RequestBody Usuario usuario) {

        Usuario nuevoUsuario =
                usuarioService.crearUsuario(usuario);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(nuevoUsuario);
    }

    // CREAR USUARIO DESDE EL PANEL ADMIN.

    @Operation(summary = "Crear usuario con rol ADMIN, VENDEDOR o CLIENTE")
    @ApiResponse(
            responseCode = "201",
            description = "Usuario creado"
    )
    @ApiResponse(
            responseCode = "403",
            description = "Solo ADMIN puede crear usuarios con rol"
    )
    @PostMapping("/admin")
    public ResponseEntity<Usuario> crearUsuarioAdmin(
            @Valid @RequestBody Usuario usuario) {

        if (!Permisos.esAdmin()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Solo un administrador puede crear usuarios con rol"
            );
        }

        Usuario nuevoUsuario =
                usuarioService.crearUsuarioAdmin(usuario);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(nuevoUsuario);
    }

    // INICIAR SESIÓN.

    @Operation(summary = "Iniciar sesión y generar JWT")
    @ApiResponse(
            responseCode = "200",
            description = "Sesión iniciada"
    )
    @ApiResponse(
            responseCode = "401",
            description = "Correo o contraseña incorrectos"
    )
    @PostMapping("/login")
    public LoginResponse iniciarSesion(
            @Valid @RequestBody LoginRequest solicitud) {

        return usuarioService.iniciarSesion(solicitud);
    }

    // ACTUALIZAR USUARIO.

    @Operation(summary = "Actualizar los datos y el rol de un usuario")
    @ApiResponse(
            responseCode = "200",
            description = "Usuario actualizado"
    )
    @PutMapping("/{id}")
    public Usuario actualizarUsuario(
            @PathVariable Long id,
            @Valid @RequestBody Usuario usuario) {

        Permisos.verificarDueno(id);

        // El cliente nunca puede cambiar su propio rol.
        if (!Permisos.esAdmin()) {

            usuario.setRol(null);

        } else {

            // Un administrador no puede cambiar su propio rol.
            if (id.equals(Permisos.usuarioActual().id())) {

                Usuario original =
                        usuarioService.buscarUsuario(id);

                if (usuario.getRol() != null &&
                        !usuario.getRol().equals(
                                original.getRol()
                        )) {

                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "No puedes cambiar el rol de tu propia cuenta"
                    );
                }

                usuario.setRol(null);
            }
        }

        return usuarioService.actualizarUsuario(
                id,
                usuario
        );
    }

    // ELIMINAR USUARIO.

    @Operation(summary = "Eliminar una cuenta de usuario")
    @ApiResponse(
            responseCode = "204",
            description = "Usuario eliminado"
    )
    @ApiResponse(
            responseCode = "403",
            description = "Operación no permitida"
    )
    @ApiResponse(
            responseCode = "409",
            description = "El usuario tiene dependencias"
    )
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarUsuario(
            @PathVariable Long id) {

        if (!Permisos.esAdmin()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Solo un administrador puede eliminar usuarios"
            );
        }

        if (id.equals(Permisos.usuarioActual().id())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No puedes eliminar tu propia cuenta"
            );
        }

        usuarioService.eliminarUsuario(id);

        return ResponseEntity.noContent().build();
    }

    // RENOVAR JWT.

    @Operation(summary = "Renovar el token JWT")
    @ApiResponse(
            responseCode = "200",
            description = "Token renovado"
    )
    @ApiResponse(
            responseCode = "401",
            description = "Refresh token inválido"
    )
    @PostMapping("/renovar")
    public LoginResponse renovarSesion(
            @Valid @RequestBody RenovarTokenRequest solicitud) {

        return usuarioService.renovarSesion(
                solicitud.refreshToken()
        );
    }

    // CERRAR SESIÓN.

    @Operation(summary = "Cerrar sesión y revocar refresh token")
    @PostMapping("/logout")
    public ResponseEntity<Void> cerrarSesion(
            @Valid @RequestBody RenovarTokenRequest solicitud) {

        usuarioService.cerrarSesion(
                solicitud.refreshToken()
        );

        return ResponseEntity.noContent().build();
    }
}