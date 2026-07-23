package com.dealwear.auth_service;

import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.repository.UserRepository;
import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.scheduling.annotation.EnableScheduling;
import lombok.extern.slf4j.Slf4j;

import org.springframework.scheduling.annotation.EnableAsync;

@Slf4j
@SpringBootApplication(scanBasePackages = "com.dealwear")
@EnableScheduling
@EnableAsync
public class AuthServiceApplication {

    public static void main(String[] args) {
        // Load .env from workspace root or current directory
        Dotenv dotenv = Dotenv.configure()
                .directory("../../") // If running from service/auth-service
                .ignoreIfMissing()
                .load();
        
        // If not found, try current directory (if running from root)
        if (dotenv.get("DB_URL") == null) {
            dotenv = Dotenv.configure()
                .directory("./")
                .ignoreIfMissing()
                .load();
        }

        // Đẩy tất cả biến từ .env vào System Properties để Spring Boot nhận được
        dotenv.entries().forEach(entry -> {
            if (System.getProperty(entry.getKey()) == null) {
                System.setProperty(entry.getKey(), entry.getValue());
            }
        });

        SpringApplication.run(AuthServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String tempEmail = System.getProperty("ADMIN_EMAIL");
            if (tempEmail == null) tempEmail = System.getenv().getOrDefault("ADMIN_EMAIL", "admin@dealwear.vn");
            if (tempEmail != null) tempEmail = tempEmail.trim();
            
            String tempPass = System.getProperty("ADMIN_PASSWORD");
            if (tempPass == null) tempPass = System.getenv("ADMIN_PASSWORD");
            if (tempPass != null) tempPass = tempPass.trim();
            
            if (tempPass == null || tempPass.isBlank()) {
                tempPass = io.hypersistence.tsid.TSID.fast().toString().toUpperCase() + "@1";
                log.warn("CẢNH BÁO: Không tìm thấy ADMIN_PASSWORD trong biến môi trường.");
                log.warn("Đã tạo mật khẩu Admin ngẫu nhiên: {}", tempPass);
                log.warn("Hãy lưu lại mật khẩu này hoặc cấu hình ADMIN_PASSWORD trong file .env!");
            }
            
            final String finalAdminPass = tempPass;
            final String finalAdminEmail = tempEmail;
            
            userRepository.findByEmail(finalAdminEmail).ifPresentOrElse(
                admin -> {
                    // Trong môi trường Production, Admin có thể tự đổi mật khẩu qua giao diện.
                    // Do đó, nếu tài khoản đã tồn tại, KHÔNG ĐƯỢC ghi đè mật khẩu từ file .env nữa.
                    // Chúng ta chỉ đảm bảo tài khoản này có đúng quyền ADMIN và trạng thái ACTIVE.
                    boolean updated = false;
                    if (!"ROLE_ADMIN".equals(admin.getRole())) {
                        admin.setRole("ROLE_ADMIN");
                        updated = true;
                    }
                    if (!"ACTIVE".equals(admin.getStatus())) {
                        admin.setStatus("ACTIVE");
                        updated = true;
                    }
                    
                    // Cơ chế Force Reset (Chỉ dùng cho Local Dev hoặc lúc khẩn cấp)
                    String forceReset = System.getProperty("FORCE_ADMIN_RESET");
                    if (forceReset == null) forceReset = System.getenv("FORCE_ADMIN_RESET");
                    if (forceReset != null) forceReset = forceReset.trim();
                    
                    if ("true".equalsIgnoreCase(forceReset)) {
                        admin.setPassword(passwordEncoder.encode(finalAdminPass));
                        updated = true;
                        log.warn("CẢNH BÁO: Đã GHI ĐÈ mật khẩu Admin từ .env do cờ FORCE_ADMIN_RESET=true. Hãy tắt cờ này trên Production!");
                    }

                    if (updated) {
                        userRepository.save(admin);
                        log.info("Đã khôi phục quyền/trạng thái cho tài khoản Admin: {}", finalAdminEmail);
                    } else {
                        log.info("Tài khoản Admin {} đã tồn tại và hợp lệ.", finalAdminEmail);
                    }
                },
                () -> {
                    User admin = User.builder()
                        .email(finalAdminEmail)
                        .password(passwordEncoder.encode(finalAdminPass))
                        .role("ROLE_ADMIN")
                        .fullName("System Admin")
                        .phoneNumber("0900000000")
                        .status("ACTIVE")
                        .build();
                    userRepository.save(admin);
                    log.info("Đã khởi tạo mới tài khoản Admin: {}", finalAdminEmail);
                }
            );
        };
    }
}
