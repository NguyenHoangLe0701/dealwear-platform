package com.dealwear.auth_service.service;

import com.dealwear.common_lib.exception.AuthErrorCode;
import com.dealwear.common_lib.exception.AppException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
public class CaptchaService {

    private static final String RECAPTCHA_VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";
    private static final String CAPTCHA_TOKEN_USED_PREFIX = "captcha:token:used:";

    @Value("${recaptcha.secret}")
    private String recaptchaSecret;

    @Value("${recaptcha.enabled:true}")
    private boolean recaptchaEnabled;

    @Value("${app.security.test-bypass.enabled:false}")
    private boolean testBypassEnabled;

    @Value("${spring.profiles.active:dev}")
    private String activeProfile;

    @jakarta.annotation.PostConstruct
    public void validateBypassOnProduction() {
        boolean isProd = "prod".equalsIgnoreCase(activeProfile) || "production".equalsIgnoreCase(activeProfile);
        if (isProd && testBypassEnabled) {
            throw new IllegalStateException(
                    "NGHIÊM TRỌNG: test-bypass PHẢI tắt trên môi trường Production! " +
                    "Hãy đặt app.security.test-bypass.enabled=false.");
        }
    }

    private final StringRedisTemplate redisTemplate;
    private final RestTemplate restTemplate;

    public CaptchaService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
        org.springframework.http.client.SimpleClientHttpRequestFactory factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000); // 3s connect timeout
        factory.setReadTimeout(5000);    // 5s read timeout
        this.restTemplate = new RestTemplate(factory);
    }

    public void verifyCaptcha(String token) {
        if (!recaptchaEnabled) {
            log.info("Captcha validation is globally disabled by configuration.");
            return;
        }

        if (token == null || token.isEmpty()) {
            log.warn("Captcha token is empty");
            throw new AppException(AuthErrorCode.INVALID_CAPTCHA);
        }

        if (testBypassEnabled && "BYPASS_CAPTCHA_FOR_POSTMAN".equals(token)) {
            log.info("Bypassing Captcha for testing purposes");
            return;
        }

        String usedKey = CAPTCHA_TOKEN_USED_PREFIX + token;
        if (Boolean.TRUE.equals(redisTemplate.hasKey(usedKey))) {
            log.warn(">>> [SECURITY] CAPTCHA token replay attack detected");
            throw new AppException(AuthErrorCode.INVALID_CAPTCHA, "CAPTCHA token đã được sử dụng");
        }

        try {
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_FORM_URLENCODED);

            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("secret", recaptchaSecret);
            body.add("response", token);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    RECAPTCHA_VERIFY_URL,
                    HttpMethod.POST,
                    new HttpEntity<>(body, headers),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            Map<String, Object> responseBody = response.getBody();

            if (responseBody == null || !Boolean.TRUE.equals(responseBody.get("success"))) {
                log.warn("Captcha verification failed: {}", responseBody);
                throw new AppException(AuthErrorCode.INVALID_CAPTCHA);
            }

            redisTemplate.opsForValue().set(usedKey, "USED", 15, TimeUnit.MINUTES);
            log.debug("Captcha verified successfully");
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error communicating with reCAPTCHA server", e);
            throw new AppException(AuthErrorCode.INVALID_CAPTCHA);
        }
    }
}
