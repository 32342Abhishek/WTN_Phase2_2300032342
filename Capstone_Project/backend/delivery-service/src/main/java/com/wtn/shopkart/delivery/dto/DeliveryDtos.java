package com.wtn.shopkart.delivery.dto;

import jakarta.validation.constraints.NotNull;

public final class DeliveryDtos {

    private DeliveryDtos() {
    }

    public record CreateShipmentRequest(
            @NotNull(message = "orderId is required") Long orderId,
            Long userId,
            String address,
            String customerEmail) {
    }

    /** Direct status set, used by order-service to keep the shipment in
     *  sync when an admin changes/cancels the order status. */
    public record StatusRequest(String status) {
    }
}
