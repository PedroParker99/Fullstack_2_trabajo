/*
 * MsPedidoApplication.java — EL "BOTÓN DE ENCENDIDO" DE MS_PEDIDO
 *
 * Es la clase con el método main: al ejecutarla (o con .\mvnw spring-boot:run)
 * se prende el microservicio en el puerto 8083 (configurado en application.properties).
 * Este microservicio se encarga de: pedidos, sus detalles y el pago simulado. Su base de datos MySQL es db_pedido.
 * @SpringBootApplication hace que Spring busque solo todas las clases del paquete
 * (controllers, services, repositories, config...) y las conecte entre sí.
 */
package com.pedido.ms_pedido;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MsPedidoApplication {

	public static void main(String[] args) {
		SpringApplication.run(MsPedidoApplication.class, args);
	}

}
