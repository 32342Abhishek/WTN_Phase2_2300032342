package com.wtn.shopkart.inventory.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public final class InventoryDtos {

    private InventoryDtos() {
    }

    public record UpdateStockRequest(
            @Min(value = 0, message = "stock must not be negative") int stock,
            String productName) {
    }

    public record StockChangeRequest(
            @NotNull(message = "productId is required") Long productId,
            @Min(value = 1, message = "quantity must be at least 1") int quantity) {
    }
}
