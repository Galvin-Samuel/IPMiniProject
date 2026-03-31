package com.ecommerce.controller;

import com.ecommerce.model.Cart;
import com.ecommerce.model.CartItem;
import com.ecommerce.model.User;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.security.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private String getCurrentUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String jwt = authHeader.substring(7);
            String username = jwtUtil.extractUsername(jwt);
            Optional<User> user = userRepository.findByUsername(username);
            if (user.isPresent()) {
                return user.get().getId();
            }
        }
        return null;
    }

    @GetMapping
    public ResponseEntity<Cart> getCart(HttpServletRequest request) {
        String userId = getCurrentUserId(request);
        if (userId == null) return ResponseEntity.status(401).build();

        Optional<Cart> optionalCart = cartRepository.findByUserId(userId);
        if (optionalCart.isPresent()) {
            return ResponseEntity.ok(optionalCart.get());
        } else {
            Cart emptyCart = new Cart(null, userId, new ArrayList<>());
            return ResponseEntity.ok(emptyCart);
        }
    }

    @PostMapping("/add")
    public ResponseEntity<Cart> addToCart(@RequestBody CartItem item, HttpServletRequest request) {
        String userId = getCurrentUserId(request);
        if (userId == null) return ResponseEntity.status(401).build();

        Cart cart = cartRepository.findByUserId(userId)
                .orElse(new Cart(null, userId, new ArrayList<>()));

        boolean found = false;
        for (CartItem ci : cart.getItems()) {
            if (ci.getProductId().equals(item.getProductId())) {
                ci.setQuantity(ci.getQuantity() + item.getQuantity());
                found = true;
                break;
            }
        }

        if (!found) {
            cart.getItems().add(item);
        }

        return ResponseEntity.ok(cartRepository.save(cart));
    }

    @DeleteMapping("/remove/{productId}")
    public ResponseEntity<Cart> removeFromCart(@PathVariable String productId, HttpServletRequest request) {
        String userId = getCurrentUserId(request);
        if (userId == null) return ResponseEntity.status(401).build();

        Optional<Cart> optionalCart = cartRepository.findByUserId(userId);
        if (optionalCart.isPresent()) {
            Cart cart = optionalCart.get();
            cart.getItems().removeIf(ci -> ci.getProductId().equals(productId));
            return ResponseEntity.ok(cartRepository.save(cart));
        }

        return ResponseEntity.ok(new Cart(null, userId, new ArrayList<>()));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Cart> clearCart(HttpServletRequest request) {
        String userId = getCurrentUserId(request);
        if (userId == null) return ResponseEntity.status(401).build();

        Optional<Cart> optionalCart = cartRepository.findByUserId(userId);
        if (optionalCart.isPresent()) {
            Cart cart = optionalCart.get();
            cart.getItems().clear();
            return ResponseEntity.ok(cartRepository.save(cart));
        }

        return ResponseEntity.ok(new Cart(null, userId, new ArrayList<>()));
    }
}
