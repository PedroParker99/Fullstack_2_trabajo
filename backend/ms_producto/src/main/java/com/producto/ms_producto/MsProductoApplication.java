/*
 * MsProductoApplication.java — EL "BOTÓN DE ENCENDIDO" DE MS_PRODUCTO
 *
 * Es la clase con el método main: al ejecutarla (o con .\mvnw spring-boot:run)
 * se prende el microservicio en el puerto 8081 (configurado en application.properties).
 * Este microservicio se encarga de: productos y su inventario (stock). Su base de datos MySQL es db_producto.
 * @SpringBootApplication hace que Spring busque solo todas las clases del paquete
 * (controllers, services, repositories, config...) y las conecte entre sí.
 */
package com.producto.ms_producto;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MsProductoApplication {

	public static void main(String[] args) {
		SpringApplication.run(MsProductoApplication.class, args);
	}

}
