package com.wtn.shopkart.delivery.controller;

import com.wtn.shopkart.delivery.dto.DeliveryDtos.CreateShipmentRequest;
import com.wtn.shopkart.delivery.dto.DeliveryDtos.StatusRequest;
import com.wtn.shopkart.delivery.entity.Shipment;
import com.wtn.shopkart.delivery.service.DeliveryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @PostMapping
    public ResponseEntity<Shipment> create(@Valid @RequestBody CreateShipmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(deliveryService.createShipment(request));
    }

    @GetMapping
    public List<Shipment> shipments() {
        return deliveryService.getAll();
    }

    @GetMapping("/order/{orderId}")
    public Shipment byOrder(@PathVariable Long orderId) {
        return deliveryService.getByOrder(orderId);
    }

    @PutMapping("/order/{orderId}/advance")
    public Shipment advance(@PathVariable Long orderId) {
        return deliveryService.advance(orderId);
    }

    @PutMapping("/order/{orderId}/status")
    public Shipment setStatus(@PathVariable Long orderId, @RequestBody StatusRequest request) {
        return deliveryService.setStatus(orderId, request.status());
    }
}
