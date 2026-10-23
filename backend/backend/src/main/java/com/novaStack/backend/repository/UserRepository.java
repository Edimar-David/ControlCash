package com.novaStack.backend.repository;

import com.novaStack.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Object existsByEmail(String mail);
//    User findByEmail(String email);
}
