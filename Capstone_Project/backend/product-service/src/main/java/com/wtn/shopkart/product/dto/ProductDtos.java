package com.wtn.shopkart.product.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public final class ProductDtos {

    private ProductDtos() {
    }

    public record ProductRequest(
            @NotBlank(message = "name is required") String name,
            String brand,
            String category,
            @PositiveOrZero(message = "price must not be negative") double price,
            @PositiveOrZero(message = "mrp must not be negative") double mrp,
            double rating,
            int ratingCount,
            @PositiveOrZero(message = "stock must not be negative") int stock,
            String description,
            String highlights,
            String imageUrl,
            String badge,
            String specifications) {
    }

    public record CategoryRequest(
            @NotBlank(message = "name is required") String name,
            String description,
            String imageUrl) {
    }

    public record ReviewRequest(
            @NotBlank(message = "userName is required") String userName,
            @Min(value = 1, message = "rating must be at least 1") @Max(value = 5, message = "rating must be at most 5") int rating,
            String comment,
            String title) {
    }
}
