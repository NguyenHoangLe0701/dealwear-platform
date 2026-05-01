package com.dealwear.user_service.interceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Interceptor kiểm tra quyền ADMIN cho các thao tác nhạy cảm (DELETE user).
 *
 * User-service chạy sau Gateway, không có JWT filter riêng.
 * Gateway forward thông tin role qua header "X-User-Role" (hoặc từ cookie JWT).
 *
 * Logic:
 * - GET /users: cho phép tất cả authenticated request (admin panel gọi)
 * - DELETE /users, DELETE /users/{id}: chỉ ROLE_ADMIN mới được gọi
 */
@Slf4j
@Component
public class AdminRoleInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String method = request.getMethod();

        // Chỉ chặn DELETE request — cần ADMIN
        if ("DELETE".equalsIgnoreCase(method)) {
            String role = request.getHeader("X-User-Role");

            if (role == null || !role.contains("ADMIN")) {
                log.warn(">>> [SECURITY] Blocked DELETE request from non-ADMIN user. Role: {}, URI: {}",
                        role, request.getRequestURI());
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write("{\"code\":403,\"message\":\"Chỉ ADMIN mới được phép xóa user\"}");
                return false;
            }
            log.info(">>> [SECURITY] ADMIN DELETE authorized. Role: {}, URI: {}", role, request.getRequestURI());
        }

        return true;
    }
}
