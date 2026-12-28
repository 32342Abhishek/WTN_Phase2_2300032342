package com.wtn.shopkart.cart.controller;

import com.wtn.shopkart.cart.dto.CartDtos.AddToCartRequest;
import com.wtn.shopkart.cart.dto.CartDtos.AddToWishlistRequest;
import com.wtn.shopkart.cart.dto.CartDtos.UpdateQuantityRequest;
import com.wtn.shopkart.cart.entity.CartItem;
import com.wtn.shopkart.cart.entity.WishlistItem;
import com.wtn.shopkart.cart.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping("/cart/{userId}")
    public List<CartItem> cart(@PathVariable Long userId) {
        return cartService.getCart(userId);
    }

    // "/cart/items" is an alias used by the frontend; both paths are equivalent.
    @PostMapping({"/cart", "/cart/items"})
    public ResponseEntity<CartItem> addToCart(@Valid @RequestBody AddToCartRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cartService.addToCart(request));
    }

    @PutMapping("/cart/{id}")
    public CartItem updateQuantity(@PathVariable Long id, @Valid @RequestBody UpdateQuantityRequest request) {
        return cartService.updateQuantity(id, request.quantity());
    }

    @DeleteMapping("/cart/{id}")
    public ResponseEntity<Void> removeFromCart(@PathVariable Long id) {
        cartService.removeFromCart(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/cart/user/{userId}")
    public ResponseEntity<Void> clearCart(@PathVariable Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/wishlist/{userId}")
    public List<WishlistItem> wishlist(@PathVariable Long userId) {
        return cartService.getWishlist(userId);
    }

    @PostMapping("/wishlist")
    public ResponseEntity<WishlistItem> addToWishlist(@Valid @RequestBody AddToWishlistRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cartService.addToWishlist(request));
    }

    @DeleteMapping("/wishlist/{id}")
    public ResponseEntity<Void> removeFromWishlist(@PathVariable Long id) {
        cartService.removeFromWishlist(id);
        return ResponseEntity.noContent().build();
    }
}
