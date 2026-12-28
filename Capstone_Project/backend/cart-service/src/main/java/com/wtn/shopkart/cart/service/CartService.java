package com.wtn.shopkart.cart.service;

import com.wtn.shopkart.cart.dto.CartDtos.AddToCartRequest;
import com.wtn.shopkart.cart.dto.CartDtos.AddToWishlistRequest;
import com.wtn.shopkart.cart.entity.CartItem;
import com.wtn.shopkart.cart.entity.WishlistItem;
import com.wtn.shopkart.cart.exception.ResourceNotFoundException;
import com.wtn.shopkart.cart.repository.CartItemRepository;
import com.wtn.shopkart.cart.repository.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CartService {

    private final CartItemRepository cartRepository;
    private final WishlistItemRepository wishlistRepository;

    public CartService(CartItemRepository cartRepository, WishlistItemRepository wishlistRepository) {
        this.cartRepository = cartRepository;
        this.wishlistRepository = wishlistRepository;
    }

    public List<CartItem> getCart(Long userId) {
        return cartRepository.findByUserId(userId);
    }

    public CartItem addToCart(AddToCartRequest request) {
        int quantity = request.quantity() == null || request.quantity() < 1 ? 1 : request.quantity();
        return cartRepository.findByUserIdAndProductId(request.userId(), request.productId())
                .map(existing -> {
                    existing.setQuantity(existing.getQuantity() + quantity);
                    return cartRepository.save(existing);
                })
                .orElseGet(() -> cartRepository.save(new CartItem(request.userId(), request.productId(),
                        request.productName(), request.price(), request.mrp(), request.imageUrl(), quantity)));
    }

    public CartItem updateQuantity(Long id, int quantity) {
        CartItem item = cartRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found: " + id));
        item.setQuantity(quantity);
        return cartRepository.save(item);
    }

    public void removeFromCart(Long id) {
        if (!cartRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cart item not found: " + id);
        }
        cartRepository.deleteById(id);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
    }

    public List<WishlistItem> getWishlist(Long userId) {
        return wishlistRepository.findByUserId(userId);
    }

    public WishlistItem addToWishlist(AddToWishlistRequest request) {
        return wishlistRepository.findByUserIdAndProductId(request.userId(), request.productId())
                .orElseGet(() -> wishlistRepository.save(new WishlistItem(request.userId(), request.productId(),
                        request.productName(), request.price(), request.mrp(), request.imageUrl())));
    }

    public void removeFromWishlist(Long id) {
        if (!wishlistRepository.existsById(id)) {
            throw new ResourceNotFoundException("Wishlist item not found: " + id);
        }
        wishlistRepository.deleteById(id);
    }
}
