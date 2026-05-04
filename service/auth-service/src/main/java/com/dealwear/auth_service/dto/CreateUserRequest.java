package com.dealwear.auth_service.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

/**
 * DTO for Admin-initiated user creation / role update.
 * <p>
 * If the email already exists, the user's role (and optionally name/phone)
 * will be updated instead of creating a duplicate account.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreateUserRequest {

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng hợp lệ")
    private String email;

    /** Optional — defaults to a random password when creating a brand-new user. */
    private String password;

    private String name;

    @Pattern(regexp = "^(\\d{10,11})?$", message = "Số điện thoại không hợp lệ (phải từ 10-11 số)")
    private String phone;

    @NotBlank(message = "Vai trò không được để trống")
    @Pattern(regexp = "^(admin|manager|affiliate)$", message = "Vai trò phải là admin, manager hoặc affiliate")
    private String role;
}
