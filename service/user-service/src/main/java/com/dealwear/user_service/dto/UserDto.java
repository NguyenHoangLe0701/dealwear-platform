package com.dealwear.user_service.dto;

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
    String email;
    String role;
    String fullName;
    String phoneNumber;
    String status;
    String avatarUrl;
    LocalDateTime createdAt;
}
