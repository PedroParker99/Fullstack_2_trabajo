package com.usuario.ms_usuario.service;

import com.usuario.ms_usuario.dto.LoginRequest;
import com.usuario.ms_usuario.dto.LoginResponse;
import com.usuario.ms_usuario.model.Usuario;
import com.usuario.ms_usuario.repository.UsuarioRepository;
import com.usuario.ms_usuario.security.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          PasswordEncoder passwordEncoder,
                          JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    public Usuario buscarUsuario(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado con ID: " + id
                ));
    }

    // Registro de una cuenta nueva.
    // Antes React mandaba el ID y el rol, y eso tenía dos problemas:
    //   1) para saber el siguiente ID, React tenía que descargar TODOS los usuarios;
    //   2) cualquiera podía mandar "rol": "ADMIN" y registrarse como administrador.
    // Ahora los dos datos los decide el servidor y se ignora lo que venga en el JSON.
    public Usuario crearUsuario(Usuario usuario) {

        if (usuario == null ||
                usuario.getContrasena() == null || usuario.getContrasena().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La contraseña es obligatoria"
            );
        }

        if (usuarioRepository.existsByCorreo(usuario.getCorreo())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El correo ya está registrado"
            );
        }

        // El siguiente ID es el más alto que existe + 1 (si no hay nadie, parte en 1)
        Long siguienteId = usuarioRepository.findTopByOrderByIdDesc()
                .map(ultimo -> ultimo.getId() + 1)
                .orElse(1L);

        usuario.setId(siguienteId);
        usuario.setRol("CLIENTE"); // nadie se puede registrar solo como ADMIN

        // Nunca se guarda la contraseña tal como viene: se guarda su hash BCrypt.
        usuario.setContrasena(passwordEncoder.encode(usuario.getContrasena()));

        return usuarioRepository.save(usuario);
    }

    // Login: busca por correo, compara la contraseña con el hash guardado
    // y, si coincide, entrega un token JWT firmado junto con los datos del usuario.
    public LoginResponse iniciarSesion(LoginRequest solicitud) {
        Usuario usuario = usuarioRepository.findByCorreo(solicitud.correo())
                .filter(u -> u.getContrasena() != null &&
                        passwordEncoder.matches(solicitud.contrasena(), u.getContrasena()))
                // El mismo mensaje si falla el correo o la contraseña:
                // así nadie puede averiguar qué correos están registrados.
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Correo o contraseña incorrectos"
                ));

        String token = jwtService.generarToken(usuario);

        return new LoginResponse(token, usuario);
    }

    public Usuario actualizarUsuario(Long id, Usuario datos) {

        Usuario usuario = buscarUsuario(id);

        usuarioRepository.findByCorreo(datos.getCorreo())
                .filter(otro -> !otro.getId().equals(id))
                .ifPresent(otro -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "El correo ya está registrado"
                    );
                });

        usuario.setNombre(datos.getNombre());
        usuario.setApellido(datos.getApellido());
        usuario.setCorreo(datos.getCorreo());
        usuario.setTelefono(datos.getTelefono());
        // Si no viene rol (por ejemplo, desde "Mi perfil") se deja el que tenía.
        // OJO: falta que solo el ADMIN pueda cambiar el rol; eso se hace cuando
        // los microservicios revisen el token (tarea T1 del plan).
        if (datos.getRol() != null && !datos.getRol().isBlank()) {
            usuario.setRol(datos.getRol());
        }
        // La contraseña NO se toca aquí: editar datos no debe borrarla.

        return usuarioRepository.save(usuario);
    }

    public void eliminarUsuario(Long id) {

        Usuario usuario = buscarUsuario(id);

        usuarioRepository.delete(usuario);
    }
}