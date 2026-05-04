package com.dealwear.auth_service.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AuthRequest {
    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng hợp lệ")
    private String email;

    @NotBlank(message = "Mật khẩu không được để trống")
    @Size(min = 8, message = "Mật khẩu phải có độ dài ít nhất 8 ký tự")
    private String password;

    private String name;

    @Pattern(regexp = "^(\\d{10,11})?$", message = "Số điện thoại không hợp lệ (phải từ 10-11 số)")
    private String phone;
}
