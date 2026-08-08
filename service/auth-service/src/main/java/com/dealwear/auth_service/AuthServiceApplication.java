package com.dealwear.auth_service;

import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.repository.UserRepository;
import io.github.cdimascio.dotenv.Dotenv;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

import javax.crypto.SecretKey;
import java.util.Base64;

@Slf4j
@SpringBootApplication(scanBasePackages = "com.dealwear")
@EnableScheduling
@EnableAsync
public class AuthServiceApplication {

    private static final String ROLE_ADMIN = "ADMIN";
    private static final String STATUS_ACTIVE = "ACTIVE";

    @Value("${jwt.secret:}")
    private String jwtSecret;

    public static void main(String[] args) {
        Dotenv dotenv = Dotenv.configure()
                .directory("../../")
                .ignoreIfMissing()
                .load();

        if (dotenv.get("DB_URL") == null) {
            dotenv = Dotenv.configure()
                    .directory("./")
                    .ignoreIfMissing()
                    .load();
        }

        dotenv.entries().forEach(entry -> {
            if (System.getProperty(entry.getKey()) == null) {
                System.setProperty(entry.getKey(), entry.getValue());
            }
        });

        SpringApplication.run(AuthServiceApplication.class, args);
    }

    @Value("${spring.profiles.active:dev}")
    private String activeProfile;

    @Bean
    @SuppressWarnings("java:S6418") // Fallback key for local development
    public SecretKey jwtSecretKey() {
        String secret = jwtSecret == null ? "" : jwtSecret.trim();
        boolean isProd = "prod".equalsIgnoreCase(activeProfile) || "production".equalsIgnoreCase(activeProfile);

        if (secret.isEmpty()) {
            if (isProd) {
                throw new IllegalStateException("CRITICAL: JWT_SECRET environment variable is missing on PRODUCTION!");
            }
            secret = Base64.getEncoder().encodeToString("dealwear-local-dev-jwt-secret-key-123456".getBytes());
            log.warn("[DEV MODE] JWT secret not configured in auth-service, using fallback development key.");
        }

        byte[] decodedKey = Base64.getDecoder().decode(secret);
        if (isProd && decodedKey.length < 32) {
            throw new IllegalStateException("CRITICAL: JWT_SECRET must be at least 256 bits (32 bytes) on PRODUCTION!");
        }
        return Keys.hmacShaKeyFor(decodedKey);
    }

    @Bean
    CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String adminEmail = resolveAdminEmail();
            String adminPass = resolveAdminPassword();

            userRepository.findByEmail(adminEmail).ifPresentOrElse(
                    admin -> updateExistingAdmin(admin, adminPass, passwordEncoder, userRepository),
                    () -> createNewAdmin(adminEmail, adminPass, passwordEncoder, userRepository)
            );
        };
    }

    private String resolveAdminEmail() {
        String email = System.getProperty("ADMIN_EMAIL");
        if (email == null) {
            email = System.getenv().getOrDefault("ADMIN_EMAIL", "admin@dealwear.vn");
        }
        return email != null ? email.trim() : "admin@dealwear.vn";
    }

    private String resolveAdminPassword() {
        String pass = System.getProperty("ADMIN_PASSWORD");
        if (pass == null) {
            pass = System.getenv("ADMIN_PASSWORD");
        }
        if (pass != null && !pass.isBlank()) {
            return pass.trim();
        }
        String randomPass = io.hypersistence.tsid.TSID.fast().toString().toUpperCase() + "@1";
        log.warn("CẢNH BÁO: Không tìm thấy ADMIN_PASSWORD trong biến môi trường.");
        log.warn("Đã tạo mật khẩu Admin ngẫu nhiên. Xem giá trị trong biến ADMIN_PASSWORD.");
        log.warn("Hãy cấu hình ADMIN_PASSWORD trong file .env trước khi triển khai Production!");
        return randomPass;
    }

    private void updateExistingAdmin(User admin, String adminPass, PasswordEncoder passwordEncoder, UserRepository userRepository) {
        boolean updated = false;
        if (!ROLE_ADMIN.equals(admin.getRole())) {
            admin.setRole(ROLE_ADMIN);
            updated = true;
        }
        if (!STATUS_ACTIVE.equals(admin.getStatus())) {
            admin.setStatus(STATUS_ACTIVE);
            updated = true;
        }

        String forceReset = System.getProperty("FORCE_ADMIN_RESET");
        if (forceReset == null) {
            forceReset = System.getenv("FORCE_ADMIN_RESET");
        }
        if (forceReset != null) {
            forceReset = forceReset.trim();
        }

        if ("true".equalsIgnoreCase(forceReset)) {
            admin.setPassword(passwordEncoder.encode(adminPass));
            updated = true;
            log.warn("CẢNH BÁO: Đã GHI ĐÈ mật khẩu Admin từ .env do cờ FORCE_ADMIN_RESET=true. Hãy tắt cờ này trên Production!");
        }

        if (updated) {
            userRepository.save(admin);
            log.info("Đã khôi phục quyền/trạng thái cho tài khoản Admin: {}", admin.getEmail());
        } else {
            log.info("Tài khoản Admin {} đã tồn tại và hợp lệ.", admin.getEmail());
        }
    }

    private void createNewAdmin(String email, String pass, PasswordEncoder passwordEncoder, UserRepository userRepository) {
        User admin = User.builder()
                .email(email)
                .password(passwordEncoder.encode(pass))
                .role(ROLE_ADMIN)
                .fullName("System Admin")
                .phoneNumber("0900000000")
                .status(STATUS_ACTIVE)
                .build();
        userRepository.save(admin);
        log.info("Đã khởi tạo mới tài khoản Admin: {}", email);
    }
}
