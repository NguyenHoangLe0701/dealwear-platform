package com.dealwear.auth_service.repository;

import com.dealwear.auth_service.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findByIdWithLock(@org.springframework.data.repository.query.Param("id") Long id);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query(value = "UPDATE users SET last_active_at = :lastActiveAt WHERE id = :id", nativeQuery = true)
    void updateLastActiveAtDirectlyNative(@org.springframework.data.repository.query.Param("id") Long id, @org.springframework.data.repository.query.Param("lastActiveAt") java.time.LocalDateTime lastActiveAt);
}
