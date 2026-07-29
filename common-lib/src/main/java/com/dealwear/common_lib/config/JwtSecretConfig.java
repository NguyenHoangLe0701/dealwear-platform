package com.dealwear.common_lib.config;

import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.crypto.SecretKey;
import java.util.Base64;

/**
 * Validates and provides a secure JWT signing key from environment configuration.
 * Fails fast at startup if the secret is missing, too short, or not valid Base64.
 */
@Slf4j
@Configuration
@ConditionalOnClass(SecretKey.class)
public class JwtSecretConfig {

    @Value("${jwt.secret:}")
    private String jwtSecret;

    @Bean
    @ConditionalOnMissingBean(name = "jwtSecretKey")
    public SecretKey jwtSecretKey() {
        if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
            String errorMsg = "JWT_SECRET environment variable is not set. "
                    + "Generate one with: openssl rand -base64 32";
            log.error(errorMsg);
            throw new IllegalStateException(errorMsg);
        }

        try {
            byte[] decodedKey = decodeBase64(jwtSecret);

            if (decodedKey.length < 32) {
                String errorMsg = "JWT_SECRET must be at least 256 bits (32 bytes). Current: "
                        + (decodedKey.length * 8) + " bits";
                log.error(errorMsg);
                throw new IllegalArgumentException(errorMsg);
            }

            log.info("JWT secret loaded successfully ({} bytes)", decodedKey.length);
            return Keys.hmacShaKeyFor(decodedKey);
        } catch (IllegalArgumentException e) {
            String errorMsg = "JWT_SECRET must be valid Base64. Error: " + e.getMessage();
            log.error(errorMsg);
            throw new IllegalStateException(errorMsg, e);
        }
    }

    /**
     * Decode Base64 string — hỗ trợ mọi format CI/CD thường dùng:
     *   - Standard Base64: A-Za-z0-9+/ (có hoặc không có padding =)
     *   - URL-safe Base64: A-Za-z0-9-_ (có hoặc không có padding =)
     * Normalize URL-safe chars về standard, sau đó tự thêm padding nếu thiếu.
     */
    private static byte[] decodeBase64(String encoded) {
        // 1. Trim whitespace (tránh trailing newline từ env var)
        String normalized = encoded.trim();
        // 2. Chuyển URL-safe chars (-_) về standard (+/) để dùng một decoder duy nhất
        normalized = normalized.replace('-', '+').replace('_', '/');
        // 3. Thêm padding nếu thiếu
        int remainder = normalized.length() % 4;
        if (remainder == 2) {
            normalized += "==";
        } else if (remainder == 3) {
            normalized += "=";
        }
        return Base64.getDecoder().decode(normalized);
    }
}
