package com.wtn.shopkart.product.repository;

import com.wtn.shopkart.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
}
