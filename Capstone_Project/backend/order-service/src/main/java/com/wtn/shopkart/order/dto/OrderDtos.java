package com.wtn.shopkart.order.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public final class OrderDtos {

    private OrderDtos() {
    }

    public record OrderItemRequest(
            @NotNull(message = "productId is required") Long productId,
            String productName,
            double price,
            int quantity,
            String imageUrl) {
    }

    public record PlaceOrderRequest(
            @NotNull(message = "userId is required") Long userId,
            String customerName,
            String email,
            String phone,
            String address,
            String city,
            String pincode,
            String paymentMethod,
            double totalAmount,
            @NotEmpty(message = "items must not be empty") @Valid List<OrderItemRequest> items,
            String customerEmail) {
    }

    public record StatusRequest(String status) {
    }
}
