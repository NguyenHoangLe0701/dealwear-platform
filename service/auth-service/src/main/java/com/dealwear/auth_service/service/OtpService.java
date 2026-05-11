package com.dealwear.auth_service.service;

import com.dealwear.common_lib.exception.AuthErrorCode;
import com.dealwear.common_lib.event.NotificationEvent;
import com.dealwear.common_lib.exception.AppException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class OtpService {

    private final StringRedisTemplate redisTemplate;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    
    private static final String OTP_PREFIX = "dealwear:auth:otp:";
    private static final int OTP_EXPIRATION_MINUTES = 5;
    private final SecureRandom secureRandom = new SecureRandom();

    public void generateAndSendOtp(String email, String subject) {
        try {
            // 1. Generate 6-digit OTP
            String otp = String.format("%06d", secureRandom.nextInt(1000000));
            
            // 2. Save to Redis
            log.info("Saving OTP to Redis for email: {}", email);
            redisTemplate.opsForValue().set(
                    OTP_PREFIX + email,
                    otp,
                    Duration.ofMinutes(OTP_EXPIRATION_MINUTES)
            );
            
            log.info("Generated OTP for {}", email);

            // 3. Send to Kafka (Notification Service will pick it up)
            NotificationEvent event = NotificationEvent.builder()
                    .recipient(email)
                    .type("EMAIL")
                    .subject(subject)
                    .message("Mã xác thực của bạn là: " + otp)
                    .metadata(Map.of(
                            "template", "verification-email",
                            "otp", otp
                    ))
                    .source("auth-service")
                    .build();

            log.info("Sending OTP event to Kafka for {}", email);
            kafkaTemplate.send("notification-topic", event);
            log.info("Successfully sent OTP event to Kafka for {}", email);
            
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in generateAndSendOtp for {}: {}", email, e.getMessage(), e);
            throw new AppException(AuthErrorCode.SYSTEM_ERROR);
        }
    }

    public void verifyOtp(String email, String otp) {
        try {
            String savedOtp = redisTemplate.opsForValue().get(OTP_PREFIX + email);
            
            if (savedOtp == null || !savedOtp.equals(otp)) {
                log.warn("Invalid OTP attempt for {}", email);
                throw new AppException(AuthErrorCode.INVALID_OTP);
            }
            
            // Delete OTP after successful verification
            redisTemplate.delete(OTP_PREFIX + email);
            log.info("OTP verified successfully for {}", email);
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in verifyOtp for {}: {}", email, e.getMessage(), e);
            throw new AppException(AuthErrorCode.SYSTEM_ERROR);
        }
    }
    /**
     * Kiểm tra OTP hợp lệ mà KHÔNG xóa khỏi Redis.
     * Dùng cho bước "xác thực OTP" trước khi đổi mật khẩu.
     * OTP vẫn còn hiệu lực để verifyOtp() gọi lại trong resetPassword.
     */
    public void checkOtp(String email, String otp) {
        try {
            String savedOtp = redisTemplate.opsForValue().get(OTP_PREFIX + email);
            if (savedOtp == null || !savedOtp.equals(otp)) {
                log.warn("Invalid OTP check for {}", email);
                throw new AppException(AuthErrorCode.INVALID_OTP);
            }
            log.info("OTP check passed (not consumed) for {}", email);
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in checkOtp for {}: {}", email, e.getMessage(), e);
            throw new AppException(AuthErrorCode.SYSTEM_ERROR);
        }
    }
}
