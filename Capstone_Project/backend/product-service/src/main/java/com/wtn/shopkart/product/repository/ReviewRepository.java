package com.wtn.shopkart.product.repository;

import com.wtn.shopkart.product.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    java.util.List<Review> findByProductIdOrderByCreatedAtDesc(Long productId);

    java.util.List<Review> findAllByOrderByCreatedAtDesc();
}
