package com.urbanfix.api;

import org.springframework.boot.SpringApplication;

public class TestUrbanfixApiApplication {

	public static void main(String[] args) {
		SpringApplication.from(UrbanfixApiApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
