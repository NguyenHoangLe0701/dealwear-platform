package com.dealwear.gateway.filter;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;

/**
 * RBAC Filter: Kiểm soát quyền truy cập dựa trên Role ngay tại Gateway.
 * Chạy sau JwtRoleForwardingFilter để đọc được X-User-Role.
 */
@Slf4j
@Component
public class RbacFilter implements GlobalFilter, Ordered {

    // Cấu hình các đường dẫn yêu cầu quyền Admin
    private static final List<String> ADMIN_PATHS = List.of(
            "/api/admin/",
            "/api/v1/admin/",
            "/api/products/admin/",
            "/api/v1/products/admin/",
            "/api/notifications/admin/",
            "/api/v1/notifications/admin/",
            "/api/affiliates/admin/",
            "/api/v1/affiliates/admin/",
            "/api/campaigns/",
            "/api/v1/campaigns/",
            "/api/users/delete",
            "/api/products/create",
            "/api/products/update",
            "/api/products/delete",
            "/api/products/admin/moderation/",
            "/api/products/admin/secondhand/",
            "/api/v1/products/admin/secondhand/",
            "/api/v1/products/admin/support/",
            "/api/products/admin/support/"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();
        String method = exchange.getRequest().getMethod().name();
        String userRole = exchange.getRequest().getHeaders().getFirst("X-User-Role");

        // 1. Kiểm tra các đường dẫn Admin cố định hoặc bất kỳ đường dẫn nào chứa /admin/
        boolean isAdminPath = ADMIN_PATHS.stream().anyMatch(path::startsWith) || path.contains("/admin/");
        
        // 2. Kiểm tra các thao tác ghi trên Affiliate Product management
        // Public được xem (GET), nhưng chỉ Admin mới được Thêm/Sửa/Xóa
        boolean isAffiliateManagement = path.startsWith("/api/v1/affiliates/products");
        boolean isAffiliateWrite = isAffiliateManagement && 
                                 (method.equals("POST") || method.equals("PUT") || method.equals("DELETE"));

        // 3. Bảo vệ Partner Shop WRITE endpoints (POST/PUT/DELETE)
        // GET vẫn public để cho phép xem shop/sản phẩm
        boolean isPartnerShopPath = path.startsWith("/api/v1/products/partner-shops") ||
                                    path.startsWith("/api/products/partner-shops") ||
                                    path.startsWith("/api/v1/partner-shops") ||
                                    path.startsWith("/api/partner-shops");
        boolean isPartnerShopWrite = isPartnerShopPath &&
                                     (method.equals("POST") || method.equals("PUT") || method.equals("DELETE"));

        // 4. Bảo vệ sync-ai webhook — chỉ nội bộ (Internal Token check ở controller)
        // Gateway vẫn yêu cầu xác thực để không ai gọi thẳng từ ngoài
        boolean isSyncAiEndpoint = path.contains("/sync-ai");

        if (isAdminPath || isAffiliateWrite || isPartnerShopWrite || isSyncAiEndpoint) {
            boolean hasAdminRole = userRole != null && (
                    userRole.equals("ROLE_ADMIN") ||
                    userRole.equals("ADMIN") ||
                    userRole.equals("SUPER_ADMIN") ||
                    userRole.equals("ROLE_SUPER_ADMIN")
            );
            if (!hasAdminRole) {
                log.warn(">>> [RBAC] Unauthorized {} attempt to {}. UserRole: {}", method, path, userRole);
                exchange.getResponse().beforeCommit(() -> {
                    exchange.getResponse().setStatusCode(HttpStatus.FORBIDDEN);
                    exchange.getResponse().getHeaders().setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
                    return reactor.core.publisher.Mono.empty();
                });
                
                String body = "{\"code\": 1007, \"message\": \"Bạn không có quyền thực hiện thao tác này (Yêu cầu Admin)\"}";
                byte[] bytes = body.getBytes(java.nio.charset.StandardCharsets.UTF_8);
                org.springframework.core.io.buffer.DataBuffer buffer = exchange.getResponse().bufferFactory().wrap(bytes);
                
                return exchange.getResponse().writeWith(reactor.core.publisher.Mono.just(buffer));
            }
            log.debug(">>> [RBAC] Admin access granted for {} {}", method, path);
        }

        return chain.filter(exchange);
    }

    @Override
    public int getOrder() {
        // Chạy sau JwtRoleForwardingFilter (-1)
        return 0;
    }
}
