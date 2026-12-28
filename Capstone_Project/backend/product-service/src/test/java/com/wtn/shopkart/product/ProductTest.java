package com.wtn.shopkart.product;

import com.wtn.shopkart.product.entity.Product;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ProductTest {

    @Test
    void discountPercentIsComputedFromMrpAndPrice() {
        Product product = new Product();
        product.setPrice(1999);
        product.setMrp(4999);
        assertEquals(60, product.getDiscountPercent());
    }
}
