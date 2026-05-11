package com.dealwear.auth_service.entity;

import com.dealwear.common_lib.entity.generator.TsidGenerated;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "refresh_tokens", indexes = {
    @Index(name = "idx_refresh_token_family", columnList = "token_family"),
    @Index(name = "idx_refresh_token_expiry", columnList = "expiryDate"),
    @Index(name = "idx_refresh_token_revoked", columnList = "revoked")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RefreshToken {

    @Id
    @TsidGenerated
    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    @Column(nullable = false, unique = true)
    private String token;

    /**
     * Token family ID — mỗi chuỗi rotation chia sẻ cùng 1 family.
     * Nếu 1 token cũ bị replay, toàn bộ family bị vô hiệu hóa.
     */
    @Column(name = "token_family", nullable = false)
    private String tokenFamily;

    @Column(nullable = false)
    private Instant expiryDate;

    @Column(nullable = false)
    @Builder.Default
    private boolean revoked = false;
}
