/*
 * Permisos.java — REVISAR QUE SEAS EL DUEÑO DE LOS DATOS
 *
 * Regla: un CLIENTE solo puede ver o cambiar SUS propias cosas (su id del token
 * tiene que ser igual al usuarioId de los datos). ADMIN y SERVICIO pueden todo.
 * Si no se cumple, se responde 403 (Forbidden = "estás conectado, pero no tienes permiso").
 * Ejemplo: el cliente 2 no puede ver los pedidos del cliente 3.
 */
package com.pedido.ms_pedido.security;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

public final class Permisos {

    private Permisos() {
    }

    // Obtener el usuario autenticado.
    public static UsuarioAutenticado usuarioActual() {

        Authentication autenticacion =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (autenticacion != null &&
                autenticacion.getPrincipal()
                        instanceof UsuarioAutenticado usuario) {

            return usuario;
        }

        throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Debes iniciar sesión"
        );
    }

    public static boolean esAdmin() {
        return "ADMIN".equals(usuarioActual().rol());
    }

    public static boolean esVendedor() {
        return "VENDEDOR".equals(usuarioActual().rol());
    }

    // Verificar permisos de lectura.
    // ADMIN, VENDEDOR y SERVICIO pueden consultar pedidos.
    // CLIENTE solo puede consultar sus propios pedidos.
    public static void verificarLectura(Long usuarioId) {

        UsuarioAutenticado usuario = usuarioActual();

        if ("ADMIN".equals(usuario.rol()) ||
                "VENDEDOR".equals(usuario.rol()) ||
                "SERVICIO".equals(usuario.rol())) {

            return;
        }

        if ("CLIENTE".equals(usuario.rol()) &&
                usuario.id() != null &&
                usuario.id().equals(usuarioId)) {

            return;
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "No tienes permiso para consultar estos pedidos"
        );
    }

    // Verificar propiedad para operaciones de escritura.
    // El vendedor no puede modificar pedidos.
    public static void verificarDueno(Long usuarioId) {

        UsuarioAutenticado usuario = usuarioActual();

        if ("VENDEDOR".equals(usuario.rol())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "El vendedor tiene permisos de solo lectura"
            );
        }

        if ("ADMIN".equals(usuario.rol()) ||
                "SERVICIO".equals(usuario.rol())) {

            return;
        }

        if (!"CLIENTE".equals(usuario.rol()) ||
                usuario.id() == null ||
                !usuario.id().equals(usuarioId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para modificar estos datos"
            );
        }
    }
}