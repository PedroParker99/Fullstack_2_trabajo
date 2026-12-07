/*
 * MsCuponApplication.java — EL "BOTÓN DE ENCENDIDO" DE MS_CUPON
 *
 * Es la clase con el método main: al ejecutarla (o con .\mvnw spring-boot:run)
 * se prende el microservicio en el puerto 8088 (configurado en application.properties).
 * Este microservicio se encarga de: cupones de descuento. Su base de datos MySQL es db_cupon.
 * @SpringBootApplication hace que Spring busque solo todas las clases del paquete
 * (controllers, services, repositories, config...) y las conecte entre sí.
 */
package com.cupon.ms_cupon;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MsCuponApplication {

	public static void main(String[] args) {
		SpringApplication.run(MsCuponApplication.class, args);
	}

}
