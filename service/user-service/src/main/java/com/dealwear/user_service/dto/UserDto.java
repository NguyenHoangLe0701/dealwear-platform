package com.dealwear.user_service.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserDto {
    String id;

    @NotBlank(message = "EMAIL_NOT_BLANK")
    @Email(message = "EMAIL_INVALID")
    String email;

    @NotBlank(message = "ROLE_NOT_BLANK")
    String role;

    @NotBlank(message = "FULLNAME_NOT_BLANK")
    String fullName;

    @Pattern(regexp = "^\\d{10,11}$", message = "PHONE_INVALID")
    String phoneNumber;

    String status;
    String avatarUrl;
    LocalDateTime createdAt;
    LocalDateTime lastActiveAt;
    LocalDateTime deletedAt;
}
