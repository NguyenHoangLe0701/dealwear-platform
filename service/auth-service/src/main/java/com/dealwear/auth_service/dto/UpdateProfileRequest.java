package com.dealwear.auth_service.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequest {
    @NotBlank(message = "FULLNAME_NOT_BLANK")
    private String fullName;

    @Pattern(regexp = "^\\d{10,11}$", message = "PHONE_INVALID")
    private String phoneNumber;

    private String avatarUrl;
}
