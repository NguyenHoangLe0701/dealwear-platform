package com.dealwear.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.csrf.CookieServerCsrfTokenRepository;
import org.springframework.security.web.server.csrf.ServerCsrfTokenRequestAttributeHandler;
import org.springframework.security.web.server.util.matcher.ServerWebExchangeMatcher;
import org.springframework.http.HttpMethod;
import org.springframework.web.server.WebFilter;
import reactor.core.publisher.Mono;
import org.springframework.security.web.server.csrf.CsrfToken;

/**
 * Cấu hình Spring Security cho Gateway (WebFlux).
 * Vô hiệu hóa Basic Auth mặc định để tránh hiển thị popup đăng nhập của trình duyệt.
 * Việc phân quyền và xác thực được xử lý qua JwtRoleForwardingFilter và RbacFilter.
 */
@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    @Bean
    public SecurityWebFilterChain springSecurityFilterChain(ServerHttpSecurity http) {
        // Cấu hình CSRF Token Handler để tắt tính năng bảo vệ BREACH (XOR token).
        // Nếu không có cấu hình này, Spring Security 6 sẽ mã hóa Token (XOR),
        // khiến cho Postman hoặc Frontend (React/Angular) khi copy Cookie sang Header sẽ bị báo "Invalid CSRF Token".
        ServerCsrfTokenRequestAttributeHandler requestHandler = new ServerCsrfTokenRequestAttributeHandler();

        http
            // Kích hoạt CSRF sử dụng Cookie (cho phép JS Frontend đọc được Cookie XSRF-TOKEN)
            .csrf(csrf -> csrf
                .csrfTokenRepository(CookieServerCsrfTokenRepository.withHttpOnlyFalse())
                .csrfTokenRequestHandler(requestHandler)
                .requireCsrfProtectionMatcher(getCsrfProtectionMatcher())
            )
            // Tắt CORS của Spring Security để nhường quyền xử lý cho Spring Cloud Gateway (trong application.properties)
            .cors(ServerHttpSecurity.CorsSpec::disable)
            // Tắt Basic Auth (popup đăng nhập mặc định của trình duyệt mà bạn đang gặp phải)
            .httpBasic(ServerHttpSecurity.HttpBasicSpec::disable)
            // Tắt form login mặc định
            .formLogin(ServerHttpSecurity.FormLoginSpec::disable)
            // Cho phép tất cả các request đi qua Security mặc định. 
            // Các filter tùy chỉnh của Gateway sẽ tự động kiểm tra token JWT sau.
            .authorizeExchange(exchanges -> exchanges.anyExchange().permitAll());
            
        return http.build();
    }

    private ServerWebExchangeMatcher getCsrfProtectionMatcher() {
        return exchange -> {
            String path = exchange.getRequest().getPath().value();
            // Bỏ qua CSRF cho các API công khai không cần bảo vệ (Login, Register, Webhooks)
            if (path.contains("/auth/login") || 
                path.contains("/auth/register") || 
                path.contains("/auth/send-otp") ||
                path.contains("/auth/verify-") ||
                path.contains("/auth/forgot-password") ||
                path.contains("/auth/reset-password") ||
                path.contains("/affiliate/webhooks")) {
                return ServerWebExchangeMatcher.MatchResult.notMatch();
            }

            HttpMethod method = exchange.getRequest().getMethod();
            if (HttpMethod.GET.equals(method) || HttpMethod.HEAD.equals(method) || 
                HttpMethod.TRACE.equals(method) || HttpMethod.OPTIONS.equals(method)) {
                return ServerWebExchangeMatcher.MatchResult.notMatch();
            }
            // Chỉ yêu cầu CSRF nếu Request chứa cookie đăng nhập (dealwear_access_token)
            if (exchange.getRequest().getCookies().containsKey("dealwear_access_token")) {
                return ServerWebExchangeMatcher.MatchResult.match();
            }
            return ServerWebExchangeMatcher.MatchResult.notMatch();
        };
    }

    /**
     * Trong WebFlux, CsrfToken được tạo lười (lazy). 
     * Filter này bắt buộc WebFlux phải tạo và trả về Cookie XSRF-TOKEN ngay lập tức.
     */
    @Bean
    public WebFilter csrfWebFilter() {
        return (exchange, chain) -> {
            Mono<CsrfToken> csrfToken = exchange.getAttribute(CsrfToken.class.getName());
            if (csrfToken != null) {
                return csrfToken.flatMap(token -> chain.filter(exchange));
            }
            return chain.filter(exchange);
        };
    }
}
