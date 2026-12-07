/*
 * MsDireccionApplication.java — EL "BOTÓN DE ENCENDIDO" DE MS_DIRECCION
 *
 * Es la clase con el método main: al ejecutarla (o con .\mvnw spring-boot:run)
 * se prende el microservicio en el puerto 8086 (configurado en application.properties).
 * Este microservicio se encarga de: direcciones de entrega. Su base de datos MySQL es db_direccion.
 * @SpringBootApplication hace que Spring busque solo todas las clases del paquete
 * (controllers, services, repositories, config...) y las conecte entre sí.
 */
package com.direccion.ms_direccion;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MsDireccionApplication {

	public static void main(String[] args) {
		SpringApplication.run(MsDireccionApplication.class, args);
	}

}
