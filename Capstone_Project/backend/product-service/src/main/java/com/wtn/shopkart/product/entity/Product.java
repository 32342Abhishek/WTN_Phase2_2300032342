package com.wtn.shopkart.product.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

@Entity
@Table(name = "product_products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String brand;
    private String category;
    private double price;
    private double mrp;
    private double rating;
    private int ratingCount;
    private int stock;

    @Column(length = 2000)
    private String description;

    @Column(length = 1000)
    private String highlights;

    private String imageUrl;
    private String badge;

    // Full specifications as JSON ({about, keyFeatures, groups}); nullable so
    // rows created before this column existed keep working (the frontend
    // merges bundled specs for seeded products when this is null).
    // TEXT, not VARCHAR: MySQL caps VARCHAR at 16383 chars (utf8mb4 row
    // limit), so length=20000 made Hibernate's ALTER TABLE fail and the
    // service crashed on startup against an existing table.
    @Column(columnDefinition = "TEXT")
    private String specifications;

    public Product() {
    }

    public Product(String name, String brand, String category, double price, double mrp,
                   double rating, int ratingCount, int stock, String description,
                   String highlights, String imageUrl, String badge) {
        this.name = name;
        this.brand = brand;
        this.category = category;
        this.price = price;
        this.mrp = mrp;
        this.rating = rating;
        this.ratingCount = ratingCount;
        this.stock = stock;
        this.description = description;
        this.highlights = highlights;
        this.imageUrl = imageUrl;
        this.badge = badge;
    }

    @Transient
    public int getDiscountPercent() {
        if (mrp <= 0) {
            return 0;
        }
        return (int) Math.round((mrp - price) * 100.0 / mrp);
    }

    public void setDiscountPercent(int discountPercent) {
        // Computed from price/mrp; accepted in requests but not stored.
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }
    public double getMrp() { return mrp; }
    public void setMrp(double mrp) { this.mrp = mrp; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public int getRatingCount() { return ratingCount; }
    public void setRatingCount(int ratingCount) { this.ratingCount = ratingCount; }
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getHighlights() { return highlights; }
    public void setHighlights(String highlights) { this.highlights = highlights; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }
    public String getSpecifications() { return specifications; }
    public void setSpecifications(String specifications) { this.specifications = specifications; }
}
