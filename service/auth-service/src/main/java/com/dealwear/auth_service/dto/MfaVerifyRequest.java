package com.dealwear.auth_service.dto;

import lombok.Data;

@Data
public class MfaVerifyRequest {
    private String tempToken; // JWT or unique string from login
    private String code;      // 6-digit code
    private Boolean rememberMe;
}
