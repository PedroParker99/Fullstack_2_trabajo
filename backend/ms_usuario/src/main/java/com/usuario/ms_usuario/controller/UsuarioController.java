/*
 * UsuarioController.java — LAS RUTAS DE ms_usuario (/api/usuarios)
 *
 * Registro y login son públicos. Lo demás necesita token, y con Permisos
 * se revisa que un cliente solo vea o edite SU propia cuenta.
 */
package com.usuario.ms_usuario.controller;

import com.usuario.ms_usuario.model.Usuario;
import com.usuario.ms_usuario.service.UsuarioService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

import java.util.List;
import com.usuario.ms_usuario.dto.LoginRequest;
import com.usuario.ms_usuario.dto.LoginResponse;
import com.usuario.ms_usuario.security.Permisos;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @Operation(summary = "Listar todos los usuarios")
    // GET /api/usuarios -> todos (solo ADMIN).
    @GetMapping
    public List<Usuario> listarUsuarios() {
        return usuarioService.listarUsuarios();
    }

    @Operation(summary = "Buscar un usuario por su ID")
    @ApiResponse(responseCode = "200", description = "Usuario encontrado")
    @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    // GET /api/usuarios/2 -> un usuario (si eres tú, o si eres admin/servicio).
    @GetMapping("/{id}")
    public Usuario buscarUsuario(@PathVariable Long id) {
        Permisos.verificarDueno(id); // un cliente solo puede ver su propia cuenta
        return usuarioService.buscarUsuario(id);
    }

    @Operation(summary = "Registrar un usuario")
    @ApiResponse(responseCode = "201", description = "Usuario registrado")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    @ApiResponse(responseCode = "409", description = "Correo ya registrado")
    // POST /api/usuarios -> registro de una cuenta nueva. Responde 201.
    @PostMapping
    public ResponseEntity<Usuario> crearUsuario(@Valid @RequestBody Usuario usuario) {
        Usuario nuevoUsuario = usuarioService.crearUsuario(usuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevoUsuario);
    }

    @Operation(summary = "Iniciar sesión: devuelve un token JWT y los datos del usuario")
    @ApiResponse(responseCode = "200", description = "Sesión iniciada")
    @ApiResponse(responseCode = "401", description = "Correo o contraseña incorrectos")
    // POST /api/usuarios/login -> devuelve { token, usuario } o 401 si los datos están mal.
    @PostMapping("/login")
    public LoginResponse iniciarSesion(@Valid @RequestBody LoginRequest solicitud) {
        return usuarioService.iniciarSesion(solicitud);
    }

    @Operation(summary = "Actualizar un usuario")
    @ApiResponse(responseCode = "200", description = "Usuario actualizado")
    @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    @ApiResponse(responseCode = "409", description = "Correo ya registrado")
    // PUT /api/usuarios/2 -> editar datos.
    @PutMapping("/{id}")
    public Usuario actualizarUsuario(
            @PathVariable Long id,
            @Valid @RequestBody Usuario usuario) {

        Permisos.verificarDueno(id); // un cliente solo puede editar su propia cuenta

        // Solo el ADMIN puede cambiar roles. Si lo intenta un cliente, borro el rol
        // que mandó y el service deja el que ya tenía (así nadie se sube a ADMIN solo).
        if (!Permisos.esAdmin()) {
            usuario.setRol(null);
        }

        return usuarioService.actualizarUsuario(id, usuario);
    }

    @Operation(summary = "Eliminar un usuario")
    @ApiResponse(responseCode = "204", description = "Usuario eliminado")
    @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    // DELETE /api/usuarios/2 -> borrar (solo ADMIN).
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarUsuario(@PathVariable Long id) {
        usuarioService.eliminarUsuario(id);
        return ResponseEntity.noContent().build();
    }
}