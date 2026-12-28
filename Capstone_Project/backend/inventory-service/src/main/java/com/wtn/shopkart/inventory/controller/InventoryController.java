package com.wtn.shopkart.inventory.controller;

import com.wtn.shopkart.inventory.dto.InventoryDtos.StockChangeRequest;
import com.wtn.shopkart.inventory.dto.InventoryDtos.UpdateStockRequest;
import com.wtn.shopkart.inventory.entity.InventoryItem;
import com.wtn.shopkart.inventory.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public List<InventoryItem> inventory() {
        return inventoryService.getAll();
    }

    @GetMapping("/product/{productId}")
    public InventoryItem byProduct(@PathVariable Long productId) {
        return inventoryService.getByProduct(productId);
    }

    @PutMapping("/product/{productId}")
    public InventoryItem updateStock(@PathVariable Long productId,
                                     @Valid @RequestBody UpdateStockRequest request) {
        return inventoryService.updateStock(productId, request.stock(), request.productName());
    }

    @PostMapping("/reduce")
    public InventoryItem reduce(@Valid @RequestBody StockChangeRequest request) {
        return inventoryService.reduce(request.productId(), request.quantity());
    }

    @PostMapping("/restore")
    public InventoryItem restore(@Valid @RequestBody StockChangeRequest request) {
        return inventoryService.restore(request.productId(), request.quantity());
    }

    @GetMapping("/low-stock")
    public List<InventoryItem> lowStock() {
        return inventoryService.lowStock();
    }
}
