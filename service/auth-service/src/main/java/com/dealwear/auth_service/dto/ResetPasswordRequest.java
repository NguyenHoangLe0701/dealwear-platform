package com.dealwear.auth_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ResetPasswordRequest {
    @NotBlank(message = "Email không được để trống")
    private String email;

    @NotBlank(message = "Mã OTP không được để trống")
    @Pattern(regexp = "^\\d{6}$", message = "Mã OTP phải bao gồm 6 chữ số")
    private String token;

    @NotBlank(message = "Mật khẩu không được để trống")
    @Size(min = 8, max = 40, message = "Mật khẩu phải có độ dài từ 8 đến 40 ký tự")
    @Pattern(regexp = "^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?\":{}|<>]).*$", message = "Mật khẩu phải có ít nhất 1 chữ in hoa và 1 ký tự đặc biệt")
    private String newPassword;
}
