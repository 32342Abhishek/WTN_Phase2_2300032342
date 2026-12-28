package com.wtn.shopkart.delivery.dto;

import jakarta.validation.constraints.NotNull;

public final class DeliveryDtos {

    private DeliveryDtos() {
    }

    public record CreateShipmentRequest(
            @NotNull(message = "orderId is required") Long orderId,
            Long userId,
            String address) {
    }
}
