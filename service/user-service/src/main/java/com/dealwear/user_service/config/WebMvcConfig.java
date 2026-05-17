package com.dealwear.user_service.config;

import com.dealwear.user_service.interceptor.AdminRoleInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Đăng ký interceptor kiểm tra quyền ADMIN cho các endpoint nhạy cảm.
 */
@Configuration
@RequiredArgsConstructor
public class WebMvcConfig implements WebMvcConfigurer {

    private final AdminRoleInterceptor adminRoleInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        // Chỉ chặn DELETE endpoint — cần role ADMIN
        registry.addInterceptor(adminRoleInterceptor)
                .addPathPatterns("/users/**")    // DELETE /users/{id}
                .excludePathPatterns("/actuator/**", "/swagger-ui/**", "/api-docs/**", "/users/public/**");
    }
}
