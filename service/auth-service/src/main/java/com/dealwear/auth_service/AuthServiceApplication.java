package com.dealwear.auth_service;

import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.repository.UserRepository;
import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableDiscoveryClient
@EnableScheduling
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
            String adminEmail = System.getenv().getOrDefault("ADMIN_EMAIL", "admin@dealwear.vn");
            String adminPass = System.getenv("ADMIN_PASSWORD");
            
            if (adminPass == null || adminPass.isBlank()) {
                adminPass = java.util.UUID.randomUUID().toString();
                System.out.println(">>> CẢNH BÁO: Không tìm thấy ADMIN_PASSWORD trong biến môi trường.");
                System.out.println(">>> Đã tạo mật khẩu Admin ngẫu nhiên: " + adminPass);
                System.out.println(">>> Hãy lưu lại mật khẩu này hoặc cấu hình ADMIN_PASSWORD trong file .env!");
            }
            
            final String finalAdminPass = adminPass;
            
            userRepository.findByEmail(adminEmail).ifPresentOrElse(
                admin -> {
                    // Cập nhật lại mật khẩu mới nhất từ code cho chắc chắn
                    admin.setPassword(passwordEncoder.encode(finalAdminPass));
                    admin.setStatus("ACTIVE");
                    admin.setRole("ROLE_ADMIN");
                    userRepository.save(admin);
                    System.out.println(">>> Đã cập nhật mật khẩu Admin: " + adminEmail);
                },
                () -> {
                    User admin = User.builder()
                        .email(adminEmail)
                        .password(passwordEncoder.encode(finalAdminPass))
                        .role("ROLE_ADMIN")
                        .fullName("System Admin")
                        .phoneNumber("0900000000")
                        .status("ACTIVE")
                        .build();
                    userRepository.save(admin);
                    System.out.println(">>> Đã khởi tạo mới tài khoản Admin: " + adminEmail);
                }
            );
        };
    }
}
