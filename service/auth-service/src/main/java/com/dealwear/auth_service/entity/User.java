package com.dealwear.auth_service.entity;

import com.dealwear.common_lib.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class User extends BaseEntity {

    @Column(unique = true, nullable = false)
    @jakarta.validation.constraints.Email(message = "EMAIL_INVALID")
    @jakarta.validation.constraints.NotBlank(message = "EMAIL_NOT_BLANK")
    private String email;

    @Column(nullable = false)
    @jakarta.validation.constraints.NotBlank(message = "PASSWORD_NOT_BLANK")
    @jakarta.validation.constraints.Size(min = 8, message = "PASSWORD_TOO_SHORT")
    private String password;

    @Column(nullable = false)
    @jakarta.validation.constraints.NotBlank(message = "ROLE_NOT_BLANK")
    private String role; 

    @Column(name = "full_name")
    private String fullName;

    @Column(name = "phone_number")
    private String phoneNumber;

    @Column(name = "status")
    private String status;

    @Column(name = "avatar_url")
    private String avatarUrl;

    @Builder.Default
    @Column(name = "mfa_enabled")
    private boolean mfaEnabled = false;

    @Column(name = "mfa_type")
    private String mfaType; // "EMAIL" or "APP"

    @Column(name = "mfa_secret")
    private String mfaSecret;

    @Column(name = "last_active_at")
    private java.time.LocalDateTime lastActiveAt;

    @Column(name = "deleted_at")
    private java.time.LocalDateTime deletedAt;
}
