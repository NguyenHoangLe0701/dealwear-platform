package com.dealwear.auth_service.repository;

import com.dealwear.auth_service.entity.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserSessionRepository extends JpaRepository<UserSession, Long> {
    List<UserSession> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<UserSession> findBySessionId(String sessionId);
    Optional<UserSession> findByToken(String token);
    void deleteByToken(String token);
    void deleteByUserId(Long userId);
}
