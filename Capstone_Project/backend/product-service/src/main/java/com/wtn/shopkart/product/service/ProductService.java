package com.wtn.shopkart.product.service;

import com.wtn.shopkart.product.dto.ProductDtos.CategoryRequest;
import com.wtn.shopkart.product.dto.ProductDtos.ProductRequest;
import com.wtn.shopkart.product.dto.ProductDtos.ReviewRequest;
import com.wtn.shopkart.product.entity.Category;
import com.wtn.shopkart.product.entity.Product;
import com.wtn.shopkart.product.entity.Review;
import com.wtn.shopkart.product.exception.ResourceNotFoundException;
import com.wtn.shopkart.product.repository.CategoryRepository;
import com.wtn.shopkart.product.repository.ProductRepository;
import com.wtn.shopkart.product.repository.ReviewRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;

    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository,
                          ReviewRepository reviewRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.reviewRepository = reviewRepository;
    }

    public List<Product> search(String search, String category, Double minPrice, Double maxPrice,
                                Double minRating, String sort) {
        List<Product> result = productRepository.findAll().stream()
                .filter(p -> search == null || search.isBlank()
                        || (p.getName() + " " + p.getBrand() + " " + p.getCategory())
                                .toLowerCase().contains(search.toLowerCase()))
                .filter(p -> category == null || category.isBlank()
                        || category.equalsIgnoreCase("All")
                        || p.getCategory().equalsIgnoreCase(category))
                .filter(p -> minPrice == null || p.getPrice() >= minPrice)
                .filter(p -> maxPrice == null || p.getPrice() <= maxPrice)
                .filter(p -> minRating == null || p.getRating() >= minRating)
                .toList();
        if (sort == null) {
            return result;
        }
        return switch (sort) {
            case "priceAsc" -> result.stream().sorted(Comparator.comparingDouble(Product::getPrice)).toList();
            case "priceDesc" -> result.stream().sorted(Comparator.comparingDouble(Product::getPrice).reversed()).toList();
            case "rating" -> result.stream().sorted(Comparator.comparingDouble(Product::getRating).reversed()).toList();
            case "popularity" -> result.stream().sorted(Comparator.comparingInt(Product::getRatingCount).reversed()).toList();
            default -> result;
        };
    }

    public Product getById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
    }

    public Product create(ProductRequest request) {
        Product product = new Product();
        apply(product, request);
        return productRepository.save(product);
    }

    public Product update(Long id, ProductRequest request) {
        Product product = getById(id);
        apply(product, request);
        return productRepository.save(product);
    }

    public void delete(Long id) {
        productRepository.delete(getById(id));
    }

    private void apply(Product product, ProductRequest r) {
        product.setName(r.name());
        product.setBrand(r.brand());
        product.setCategory(r.category());
        product.setPrice(r.price());
        product.setMrp(r.mrp());
        product.setRating(r.rating());
        product.setRatingCount(r.ratingCount());
        product.setStock(r.stock());
        product.setDescription(r.description());
        product.setHighlights(r.highlights());
        product.setImageUrl(r.imageUrl());
        product.setBadge(r.badge());
    }

    public List<Category> getCategories() {
        return categoryRepository.findAll();
    }

    public Category createCategory(CategoryRequest request) {
        if (categoryRepository.existsByName(request.name())) {
            throw new IllegalArgumentException("Category already exists: " + request.name());
        }
        return categoryRepository.save(new Category(request.name(), request.description(), request.imageUrl()));
    }

    public List<Review> getReviews(Long productId) {
        getById(productId);
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
    }

    public Review addReview(Long productId, ReviewRequest request) {
        getById(productId);
        return reviewRepository.save(new Review(productId, request.userName(),
                request.rating(), request.title(), request.comment()));
    }
}
