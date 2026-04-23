package com.dealwear.auth_service;

import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.repository.UserRepository;
import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class AuthServiceApplication {

    public static void main(String[] args) {
        Dotenv dotenv = Dotenv.configure()
                .directory("..") // .env is in the parent directory (service/.env)
                .ignoreIfMissing()
                .load();
        
        dotenv.entries().forEach(entry -> System.setProperty(entry.getKey(), entry.getValue()));
        
        SpringApplication.run(AuthServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String adminEmail = "admin@dealwear.vn";
            String adminPass = "123456";
            
            userRepository.findByEmail(adminEmail).ifPresentOrElse(
                admin -> {
                    // Cập nhật lại mật khẩu mới nhất từ code cho chắc chắn
                    admin.setPassword(passwordEncoder.encode(adminPass));
                    admin.setStatus("ACTIVE");
                    admin.setRole("ROLE_ADMIN");
                    userRepository.save(admin);
                    System.out.println(">>> Đã cập nhật mật khẩu Admin: " + adminEmail + " / " + adminPass);
                },
                () -> {
                    User admin = new User(
                        adminEmail,
                        passwordEncoder.encode(adminPass),
                        "ROLE_ADMIN",
                        "System Admin",
                        "0900000000",
                        "ACTIVE",
                        null
                    );
                    userRepository.save(admin);
                    System.out.println(">>> Đã khởi tạo mới tài khoản Admin: " + adminEmail + " / " + adminPass);
                }
            );
        };
    }
}
