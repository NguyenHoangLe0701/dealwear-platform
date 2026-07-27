package com.dealwear.auth_service.service;

import com.dealwear.common_lib.exception.AuthErrorCode;
import com.dealwear.common_lib.event.NotificationEvent;
import com.dealwear.common_lib.exception.AppException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class OtpService {

    private final StringRedisTemplate redisTemplate;
    private final RedisTemplate<String, Object> redisPubSubTemplate;
    
    private static final String OTP_PREFIX = "dealwear:auth:otp:";
    private static final String OTP_RATE_PREFIX = "dealwear:auth:otp-rate:";
    private static final int OTP_EXPIRATION_MINUTES = 5;
    private static final int OTP_RATE_MAX = 3;           // Max 3 lần / 5 phút
    private static final int OTP_RATE_WINDOW_MINUTES = 5;
    private final SecureRandom secureRandom = new SecureRandom();

    @org.springframework.beans.factory.annotation.Value("${app.security.test-bypass.enabled:false}")
    private boolean testBypassEnabled;

    public void generateAndSendOtp(String email, String subject) {
        try {
            // 0. Rate Limiting: Max 3 OTP requests per 5 minutes per email
            String rateKey = OTP_RATE_PREFIX + email;
            Long requestCount = redisTemplate.opsForValue().increment(rateKey);
            if (requestCount != null && requestCount == 1) {
                redisTemplate.expire(rateKey, Duration.ofMinutes(OTP_RATE_WINDOW_MINUTES));
            }
            if (requestCount != null && requestCount > OTP_RATE_MAX) {
                log.warn("[SECURITY] OTP rate limit exceeded for email: {}", email);
                throw new AppException(AuthErrorCode.SYSTEM_ERROR, "Bạn đã yêu cầu gửi mã OTP quá nhiều lần. Vui lòng thử lại sau 5 phút.");
            }

            // 1. Generate 6-digit OTP
            String otp = String.format("%06d", secureRandom.nextInt(1000000));
            
            // 2. Save to Redis
            log.info("Saving OTP to Redis for email: {}", email);
            redisTemplate.opsForValue().set(
                    OTP_PREFIX + email,
                    otp,
                    Duration.ofMinutes(OTP_EXPIRATION_MINUTES)
            );
            
            log.info("OTP generated and saved for {} (not logged for security)", email);

            // Determine description based on subject
            String description = "Để hoàn tất yêu cầu của bạn, vui lòng sử dụng mã xác nhận bên dưới:";
            String template = "verification-email";
            if (subject.contains("đăng ký")) {
                description = "Cảm ơn bạn đã tham gia DealWear. Để hoàn tất quá trình đăng ký, vui lòng sử dụng mã xác nhận bên dưới:";
            } else if (subject.contains("khôi phục")) {
                description = "Bạn đã yêu cầu khôi phục mật khẩu. Vui lòng sử dụng mã xác nhận bên dưới để đặt lại mật khẩu của bạn:";
            } else if (subject.contains("cài đặt 2FA")) {
                description = "Bạn đang thiết lập xác thực 2 lớp (2FA) cho tài khoản. Vui lòng sử dụng mã xác nhận bên dưới để hoàn tất cài đặt:";
            } else if (subject.contains("2FA")) {
                description = "Hệ thống phát hiện yêu cầu đăng nhập vào tài khoản của bạn. Vui lòng nhập mã xác nhận bên dưới để truy cập:";
            } else if (subject.contains("Bảo trì") || subject.contains("Quản trị")) {
                description = "Hệ thống phát hiện yêu cầu đăng nhập quyền Quản trị viên (Admin) trong thời gian bảo trì định kỳ. Vui lòng sử dụng mã xác nhận bên dưới để xác thực quyền truy cập vào hệ thống:";
                template = "maintenance-otp-email";
            }

            // 3. Send to Kafka (Notification Service will pick it up)
            NotificationEvent event = NotificationEvent.builder()
                    .recipient(email)
                    .type("EMAIL")
                    .subject(subject)
                    .message(description)
                    .metadata(Map.of(
                            "template", template,
                            "otp", otp,
                            "description", description
                    ))
                    .source("auth-service")
                    .build();

            log.info("Sending OTP event to Redis Pub/Sub for {}", email);
            redisPubSubTemplate.convertAndSend("notification-topic", event);
            log.info("Successfully sent OTP event to Redis Pub/Sub for {}", email);
            
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in generateAndSendOtp for {}: {}", email, e.getMessage(), e);
            throw new AppException(AuthErrorCode.SYSTEM_ERROR);
        }
    }

    public void verifyOtp(String email, String otp) {
        if (testBypassEnabled && "BYPASS_OTP_FOR_POSTMAN".equals(otp)) {
            log.info("Bypassing OTP verification for testing purposes for email: {}", email);
            return;
        }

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
        if (testBypassEnabled && "BYPASS_OTP_FOR_POSTMAN".equals(otp)) {
            log.info("Bypassing OTP check for testing purposes for email: {}", email);
            return;
        }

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
