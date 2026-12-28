package com.wtn.shopkart.auth.config;

import com.wtn.shopkart.auth.entity.User;
import com.wtn.shopkart.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() == 0) {
                userRepository.save(new User("Admin", "admin@shopkart.in",
                        passwordEncoder.encode("admin123"), "9000000001", "ADMIN"));
                userRepository.save(new User("Demo Customer", "customer@shopkart.in",
                        passwordEncoder.encode("customer123"), "9000000002", "CUSTOMER"));
            }
        };
    }
}
