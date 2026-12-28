package com.wtn.shopkart.inventory.service;

import com.wtn.shopkart.inventory.entity.InventoryItem;
import com.wtn.shopkart.inventory.exception.ResourceNotFoundException;
import com.wtn.shopkart.inventory.repository.InventoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    public InventoryService(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    public List<InventoryItem> getAll() {
        return inventoryRepository.findAll();
    }

    public InventoryItem getByProduct(Long productId) {
        return inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));
    }

    public InventoryItem updateStock(Long productId, int stock, String productName) {
        InventoryItem item = inventoryRepository.findByProductId(productId)
                .orElseGet(() -> new InventoryItem(productId, productName, stock));
        item.setStock(stock);
        if (productName != null && !productName.isBlank()) {
            item.setProductName(productName);
        }
        return inventoryRepository.save(item);
    }

    public InventoryItem reduce(Long productId, int quantity) {
        InventoryItem item = inventoryRepository.findByProductId(productId)
                .orElseGet(() -> new InventoryItem(productId, null, 0));
        item.setStock(Math.max(0, item.getStock() - quantity));
        return inventoryRepository.save(item);
    }

    public InventoryItem restore(Long productId, int quantity) {
        InventoryItem item = inventoryRepository.findByProductId(productId)
                .orElseGet(() -> new InventoryItem(productId, null, 0));
        item.setStock(item.getStock() + quantity);
        return inventoryRepository.save(item);
    }

    public List<InventoryItem> lowStock() {
        return inventoryRepository.findByStockLessThan(25);
    }
}
