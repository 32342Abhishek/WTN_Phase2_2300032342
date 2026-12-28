package com.wtn.shopkart.inventory.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI shopKartOpenApi() {
        return new OpenAPI().info(new Info()
                .title("ShopKart Inventory Service")
                .description("ShopKart e-commerce capstone - ShopKart Inventory Service")
                .version("1.0.0"));
    }
}
