package com.wtn.shopkart.cart.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public final class CartDtos {

    private CartDtos() {
    }

    public record AddToCartRequest(
            @NotNull(message = "userId is required") Long userId,
            @NotNull(message = "productId is required") Long productId,
            String productName,
            double price,
            double mrp,
            String imageUrl,
            Integer quantity) {
    }

    public record UpdateQuantityRequest(
            @Min(value = 1, message = "quantity must be at least 1") int quantity) {
    }

    public record AddToWishlistRequest(
            @NotNull(message = "userId is required") Long userId,
            @NotNull(message = "productId is required") Long productId,
            String productName,
            double price,
            double mrp,
            String imageUrl) {
    }
}
