package com.dealwear.auth_service.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MfaSetupResponse {
    private String secret;
    private String qrCodeImageUri; // Base64 encoded PNG or SVG
}
