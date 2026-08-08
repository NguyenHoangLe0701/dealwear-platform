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

    @org.springframework.beans.factory.annotation.Value("${spring.profiles.active:dev}")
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

    private static final String OTP_ATTEMPT_PREFIX = "dealwear:auth:otp-attempt:";
    private static final int OTP_MAX_ATTEMPTS = 5;

    public void verifyOtp(String email, String otp) {
        if (testBypassEnabled && "BYPASS_OTP_FOR_POSTMAN".equals(otp)) {
            log.info("Bỏ qua xác thực OTP cho mục đích kiểm thử: {}", email);
            return;
        }

        try {
            // Kiểm tra số lần thử sai OTP
            String attemptKey = OTP_ATTEMPT_PREFIX + email;
            Long attempts = redisTemplate.opsForValue().increment(attemptKey);
            if (attempts != null && attempts == 1) {
                redisTemplate.expire(attemptKey, Duration.ofMinutes(OTP_EXPIRATION_MINUTES));
            }
            if (attempts != null && attempts > OTP_MAX_ATTEMPTS) {
                // Xoá OTP luôn để vô hiệu hoá
                redisTemplate.delete(OTP_PREFIX + email);
                redisTemplate.delete(attemptKey);
                log.warn("[BẢO MẬT] Vượt quá {} lần thử OTP cho email: {}", OTP_MAX_ATTEMPTS, email);
                throw new AppException(AuthErrorCode.INVALID_OTP, "Quá nhiều lần thử sai. Mã OTP đã bị vô hiệu hoá. Vui lòng yêu cầu mã mới.");
            }

            String savedOtp = redisTemplate.opsForValue().get(OTP_PREFIX + email);
            
            if (savedOtp == null || !savedOtp.equals(otp)) {
                log.warn("Mã OTP không hợp lệ cho {} (lần thử thứ {})", email, attempts);
                throw new AppException(AuthErrorCode.INVALID_OTP);
            }
            
            // Xoá OTP và bộ đếm sau khi xác thực thành công
            redisTemplate.delete(OTP_PREFIX + email);
            redisTemplate.delete(attemptKey);
            log.info("Xác thực OTP thành công cho {}", email);
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Lỗi khi xác thực OTP cho {}: {}", email, e.getMessage(), e);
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
