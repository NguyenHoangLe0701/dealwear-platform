package com.dealwear.auth_service.repository;

import com.dealwear.auth_service.entity.RefreshToken;
import com.dealwear.auth_service.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    Optional<RefreshToken> findByToken(String token);
    Optional<RefreshToken> findByUser(User user);

    /**
     * Tìm tất cả token trong cùng 1 family (cho Replay Attack Detection).
     */
    List<RefreshToken> findByTokenFamily(String tokenFamily);
    
    @org.springframework.transaction.annotation.Transactional
    @Modifying
    @org.springframework.data.jpa.repository.Query(value = "DELETE FROM refresh_tokens WHERE user_id = :userId", nativeQuery = true)
    void deleteByUserIdNative(@org.springframework.data.repository.query.Param("userId") Long userId);

    @org.springframework.transaction.annotation.Transactional
    @Modifying
    int deleteByUser(User user);

    /**
     * Vô hiệu hóa toàn bộ token trong 1 family khi phát hiện Replay Attack.
     */
    @org.springframework.transaction.annotation.Transactional
    @Modifying
    @org.springframework.data.jpa.repository.Query("UPDATE RefreshToken t SET t.revoked = true WHERE t.tokenFamily = :family")
    int revokeAllByFamily(@org.springframework.data.repository.query.Param("family") String family);

    /**
     * Task P3 — Batch DELETE expired tokens.
     * 1 câu query thay vì loop từng dòng → tối ưu I/O và lock time.
     */
    @org.springframework.transaction.annotation.Transactional
    @Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM RefreshToken t WHERE t.expiryDate < :now")
    int deleteAllExpired(@org.springframework.data.repository.query.Param("now") java.time.Instant now);

    /**
     * Cleanup: xóa token đã bị revoke.
     */
    @org.springframework.transaction.annotation.Transactional
    @Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM RefreshToken t WHERE t.revoked = true")
    int deleteAllRevoked();
}
