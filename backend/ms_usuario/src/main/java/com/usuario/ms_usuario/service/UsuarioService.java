/*
 * UsuarioService.java — LAS REGLAS DE LOS USUARIOS
 *
 * - Registro: el correo no se puede repetir, el rol siempre es CLIENTE
 *   y la contraseña se guarda encriptada con BCrypt.
 * - Login: compara la contraseña escrita con el hash (passwordEncoder.matches)
 *   y, si coincide, genera el token con JwtService.
 * - Editar: no toca la contraseña, y un cliente no puede cambiarse el rol.
 */
package com.usuario.ms_usuario.service;

import com.usuario.ms_usuario.dto.LoginRequest;
import com.usuario.ms_usuario.dto.LoginResponse;
import com.usuario.ms_usuario.model.Usuario;
import com.usuario.ms_usuario.model.RefreshToken;
import com.usuario.ms_usuario.repository.UsuarioRepository;
import com.usuario.ms_usuario.favorito.repository.FavoritoRepository;
import com.usuario.ms_usuario.security.JwtService;
import com.usuario.ms_usuario.security.TokenServicioInterceptor;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class UsuarioService {

    private static final Set<String> ROLES_VALIDOS = Set.of(
            "ADMIN",
            "VENDEDOR",
            "CLIENTE"
    );

    private final UsuarioRepository usuarioRepository;
    private final FavoritoRepository favoritoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    private final RestClient pedidoClient;
    private final RestClient direccionClient;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            FavoritoRepository favoritoRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            TokenServicioInterceptor tokenServicio,
            RefreshTokenService refreshTokenService) {

        this.usuarioRepository = usuarioRepository;
        this.favoritoRepository = favoritoRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;

        this.pedidoClient = RestClient.builder()
                .baseUrl("http://localhost:8083")
                .requestInterceptor(tokenServicio)
                .build();

        this.direccionClient = RestClient.builder()
                .baseUrl("http://localhost:8086")
                .requestInterceptor(tokenServicio)
                .build();
    }

    // VALIDAR ROL.

    private void validarRol(String rol) {

        if (rol == null || !ROLES_VALIDOS.contains(rol)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rol inválido. Debe ser ADMIN, VENDEDOR o CLIENTE"
            );
        }
    }

    // LISTAR USUARIOS.

    public List<Usuario> listarUsuarios() {

        return usuarioRepository.findAll();
    }

    // BUSCAR USUARIO.

    public Usuario buscarUsuario(Long id) {

        return usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Usuario no encontrado con ID: " + id
                        )
                );
    }

    // REGISTRO PÚBLICO.
    // Siempre se asigna el rol CLIENTE.

    @Transactional
    public Usuario crearUsuario(Usuario usuario) {

        return guardarNuevoUsuario(usuario, "CLIENTE");
    }

    // CREACIÓN ADMINISTRATIVA.
    // Permite seleccionar el rol.

    @Transactional
    public Usuario crearUsuarioAdmin(Usuario usuario) {

        if (usuario == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Los datos del usuario son obligatorios"
            );
        }

        validarRol(usuario.getRol());

        return guardarNuevoUsuario(
                usuario,
                usuario.getRol()
        );
    }

    // VALIDACIÓN Y GUARDADO DE USUARIOS NUEVOS.

    private Usuario guardarNuevoUsuario(
            Usuario usuario,
            String rol) {

        if (usuario == null ||
                usuario.getContrasena() == null ||
                usuario.getContrasena().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La contraseña es obligatoria"
            );
        }

        validarRol(rol);

        if (usuarioRepository.existsByCorreo(
                usuario.getCorreo())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El correo ya está registrado"
            );
        }

        usuario.setId(null);
        usuario.setRol(rol);

        usuario.setContrasena(
                passwordEncoder.encode(
                        usuario.getContrasena()
                )
        );

        return usuarioRepository.save(usuario);
    }

    // INICIAR SESIÓN.

    @Transactional
    public LoginResponse iniciarSesion(
            LoginRequest solicitud) {

        Usuario usuario = usuarioRepository
                .findByCorreo(solicitud.correo())
                .filter(u ->
                        u.getContrasena() != null &&
                        passwordEncoder.matches(
                                solicitud.contrasena(),
                                u.getContrasena()
                        )
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Correo o contraseña incorrectos"
                        )
                );

        validarRol(usuario.getRol());

        String token =
                jwtService.generarToken(usuario);

        String refreshToken =
                refreshTokenService.generarToken(
                        usuario.getId()
                );

        return new LoginResponse(
                token,
                usuario,
                refreshToken
        );
    }

    // RENOVAR JWT.

    @Transactional
    public LoginResponse renovarSesion(String token) {

        RefreshToken refreshToken =
                refreshTokenService.validarToken(token);

        Usuario usuario = usuarioRepository
                .findById(refreshToken.getUsuarioId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "La cuenta ya no existe"
                        )
                );

        if (usuario.getRol() == null ||
                !ROLES_VALIDOS.contains(usuario.getRol())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "La cuenta tiene un rol inválido"
            );
        }

        String nuevoToken =
                jwtService.generarToken(usuario);

        String nuevoRefreshToken =
                refreshTokenService.rotarToken(refreshToken);

        return new LoginResponse(
                nuevoToken,
                usuario,
                nuevoRefreshToken
        );
    }

    // CERRAR SESIÓN.

    @Transactional
    public void cerrarSesion(String refreshToken) {

        refreshTokenService.revocarToken(refreshToken);
    }

    // ACTUALIZAR USUARIO.

    @Transactional
    public Usuario actualizarUsuario(
            Long id,
            Usuario datos) {

        Usuario usuario = buscarUsuario(id);

        usuarioRepository.findByCorreo(datos.getCorreo())
                .filter(otro ->
                        !otro.getId().equals(id))
                .ifPresent(otro -> {

                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "El correo ya está registrado"
                    );
                });

        String nuevoRol = datos.getRol();

        if (nuevoRol != null && !nuevoRol.isBlank()) {

            validarRol(nuevoRol);

            usuario.setRol(nuevoRol);
        }

        usuario.setNombre(datos.getNombre());
        usuario.setApellido(datos.getApellido());
        usuario.setCorreo(datos.getCorreo());
        usuario.setTelefono(datos.getTelefono());

        return usuarioRepository.save(usuario);
    }

    // CONSULTAR DEPENDENCIAS.

    private boolean consultarDependencia(
            RestClient cliente,
            String ruta,
            Long usuarioId,
            String dependencia) {

        Boolean existe;

        try {

            existe = cliente.get()
                    .uri(ruta, usuarioId)
                    .retrieve()
                    .body(Boolean.class);

        } catch (RestClientException e) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No se pudo verificar " + dependencia,
                    e
            );
        }

        if (existe == null) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Respuesta inválida al verificar " +
                            dependencia
            );
        }

        return existe;
    }

    // ELIMINAR USUARIO.
        @Transactional
        public void eliminarUsuario(Long id) {

        Usuario usuario = buscarUsuario(id);

        boolean tienePedidos = consultarDependencia(
                pedidoClient,
                "/api/v1/pedidos/usuario/{id}/existe",
                id,
                "los pedidos del usuario"
        );

        if (tienePedidos) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "El usuario tiene pedidos asociados"
                );
        }

        boolean tieneDirecciones = consultarDependencia(
                direccionClient,
                "/api/v1/direcciones/usuario/{id}/existe",
                id,
                "las direcciones del usuario"
        );

        if (tieneDirecciones) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "El usuario tiene direcciones registradas"
                );
        }

        // Eliminar refresh tokens.
        refreshTokenService.eliminarTokensUsuario(id);

        // Eliminar favoritos.
        favoritoRepository.deleteByUsuarioId(id);
        favoritoRepository.flush();

        // Eliminar usuario.
        usuarioRepository.delete(usuario);
        usuarioRepository.flush();
        }
}