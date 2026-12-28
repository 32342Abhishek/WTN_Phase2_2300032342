package com.wtn.shopkart.auth.repository;

import com.wtn.shopkart.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    // Phone may be stored as +91XXXXXXXXXX (new) or 10 digits (older rows),
    // so lookups pass every variant of the same number.
    Optional<User> findFirstByPhoneIn(Collection<String> phones);

    boolean existsByPhoneIn(Collection<String> phones);
}
