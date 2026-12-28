package com.wtn.shopkart.product.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI shopKartOpenApi() {
        return new OpenAPI().info(new Info()
                .title("ShopKart Product Service")
                .description("ShopKart e-commerce capstone - ShopKart Product Service")
                .version("1.0.0"));
    }
}
