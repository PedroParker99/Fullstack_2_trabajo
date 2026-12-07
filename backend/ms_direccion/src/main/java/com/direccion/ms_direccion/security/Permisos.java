/*
 * Permisos.java — REVISAR QUE SEAS EL DUEÑO DE LOS DATOS
 *
 * Regla: un CLIENTE solo puede ver o cambiar SUS propias cosas (su id del token
 * tiene que ser igual al usuarioId de los datos). ADMIN y SERVICIO pueden todo.
 * Si no se cumple, se responde 403 (Forbidden = "estás conectado, pero no tienes permiso").
 * Ejemplo: el cliente 2 no puede ver los pedidos del cliente 3.
 */
package com.direccion.ms_direccion.security;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

// Las reglas de SeguridadConfig solo miran el ROL. Pero hay casos donde además
// hay que mirar DE QUIÉN son los datos: un CLIENTE puede ver SU perfil,
// pero no el de otra persona. Para eso están estos métodos, que uso en los controllers.
public final class Permisos {

    private Permisos() {
        // Solo tiene métodos static, no se crean objetos de esta clase
    }

    // Quién hizo la petición (lo dejó guardado el JwtFiltro)
    public static UsuarioAutenticado usuarioActual() {
        Authentication autenticacion = SecurityContextHolder.getContext().getAuthentication();

        if (autenticacion != null && autenticacion.getPrincipal() instanceof UsuarioAutenticado usuario) {
            return usuario;
        }

        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Debes iniciar sesión");
    }

    public static boolean esAdmin() {
        return "ADMIN".equals(usuarioActual().rol());
    }

    // El ADMIN y los otros microservicios (SERVICIO) pueden ver los datos de cualquiera.
    // Un CLIENTE solo los suyos: si el id no es el de su token, responde 403.
    public static void verificarDueno(Long usuarioId) {
        UsuarioAutenticado usuario = usuarioActual();

        if ("ADMIN".equals(usuario.rol()) || "SERVICIO".equals(usuario.rol())) {
            return;
        }

        if (usuario.id() == null || !usuario.id().equals(usuarioId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para ver o modificar datos de otro usuario"
            );
        }
    }
}
