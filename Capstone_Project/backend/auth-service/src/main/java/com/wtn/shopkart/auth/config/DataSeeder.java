package com.wtn.shopkart.auth.config;

import com.wtn.shopkart.auth.entity.User;
import com.wtn.shopkart.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

@Configuration
public class DataSeeder {

    /**
     * Idempotent: each demo account is created only if its email is absent,
     * so restarting against a persistent MySQL database never duplicates
     * users. Existing demo accounts (e.g. created by the older version,
     * before the emailVerified/active columns existed) are marked verified
     * and active so the demo logins keep working; their password and role
     * are left untouched.
     */
    @Bean
    public CommandLineRunner seedUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            seedDemoUser(userRepository, passwordEncoder,
                    "Admin", "admin@shopkart.in", "admin123", "+919000000001", "ADMIN");
            seedDemoUser(userRepository, passwordEncoder,
                    "Demo Customer", "customer@shopkart.in", "customer123", "+919000000002", "CUSTOMER");
        };
    }

    private void seedDemoUser(UserRepository userRepository, PasswordEncoder passwordEncoder,
                              String name, String email, String password, String phone, String role) {
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isEmpty()) {
            User user = new User(name, email, passwordEncoder.encode(password), phone, role);
            user.setEmailVerified(true);
            user.setPhoneVerified(true);
            user.setActive(true);
            user.setCreatedAt(LocalDateTime.now());
            userRepository.save(user);
            return;
        }
        User user = existing.get();
        boolean changed = false;
        if (!user.isEmailVerified()) {
            user.setEmailVerified(true);
            changed = true;
        }
        if (!user.isPhoneVerified()) {
            user.setPhoneVerified(true);
            changed = true;
        }
        // Normalise demo phones seeded by older versions (10-digit form).
        if (phone.equals("+91" + user.getPhone())) {
            user.setPhone(phone);
            changed = true;
        }
        if (!user.isActive()) {
            user.setActive(true);
            changed = true;
        }
        if (user.getCreatedAt() == null) {
            user.setCreatedAt(LocalDateTime.now());
            changed = true;
        }
        if (changed) {
            userRepository.save(user);
        }
    }
}
