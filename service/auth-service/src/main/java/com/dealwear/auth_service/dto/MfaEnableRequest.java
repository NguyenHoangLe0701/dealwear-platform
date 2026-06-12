package com.dealwear.auth_service.dto;

import lombok.Data;

@Data
public class MfaEnableRequest {
    private String type; // "EMAIL" or "APP"
    private String code; // verification code
    private String secret; // the temporary secret if type="APP"
}
