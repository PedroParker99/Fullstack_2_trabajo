/*
 * MsUsuarioApplication.java — EL "BOTÓN DE ENCENDIDO" DE MS_USUARIO
 *
 * Es la clase con el método main: al ejecutarla (o con .\mvnw spring-boot:run)
 * se prende el microservicio en el puerto 8087 (configurado en application.properties).
 * Este microservicio se encarga de: usuarios, login (JWT) y favoritos. Su base de datos MySQL es db_usuario.
 * @SpringBootApplication hace que Spring busque solo todas las clases del paquete
 * (controllers, services, repositories, config...) y las conecte entre sí.
 */
package com.usuario.ms_usuario;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MsUsuarioApplication {

	public static void main(String[] args) {
		SpringApplication.run(MsUsuarioApplication.class, args);
	}

}
