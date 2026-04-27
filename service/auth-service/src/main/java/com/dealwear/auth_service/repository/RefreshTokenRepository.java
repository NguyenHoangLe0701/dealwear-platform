package com.dealwear.auth_service.repository;

import com.dealwear.auth_service.entity.RefreshToken;
import com.dealwear.auth_service.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    Optional<RefreshToken> findByToken(String token);
    Optional<RefreshToken> findByUser(User user);
    
    @org.springframework.transaction.annotation.Transactional
    @Modifying
    int deleteByUser(User user);
}
