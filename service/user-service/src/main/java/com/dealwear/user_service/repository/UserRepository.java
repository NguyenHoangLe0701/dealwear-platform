package com.dealwear.user_service.repository;

import com.dealwear.user_service.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

import org.springframework.data.repository.query.Param;

@Repository
public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {
    Optional<User> findByEmail(String email);
    void deleteAllByIdIn(Iterable<? extends Long> ids);
    void deleteByDeletedAtBefore(java.time.LocalDateTime dateTime);
    
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("UPDATE User u SET u.version = 0 WHERE u.version IS NULL")
    void fixNullVersions();

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("UPDATE User u SET u.lastActiveAt = :lastActiveAt WHERE u.id = :id")
    void updateLastActiveAtDirectly(@Param("id") Long id, @Param("lastActiveAt") java.time.LocalDateTime lastActiveAt);
}

