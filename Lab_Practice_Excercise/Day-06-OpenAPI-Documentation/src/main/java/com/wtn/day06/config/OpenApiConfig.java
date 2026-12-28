package com.wtn.day06.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI studentManagementOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Student Management API")
                        .description("Wipro TalentNext Day 06: REST CRUD API for students, "
                                + "documented with Springdoc OpenAPI.")
                        .version("1.0.0")
                        .contact(new Contact().name("Wipro TalentNext Lab")
                                .email("lab@example.com"))
                        .license(new License().name("Educational use")));
    }
}
