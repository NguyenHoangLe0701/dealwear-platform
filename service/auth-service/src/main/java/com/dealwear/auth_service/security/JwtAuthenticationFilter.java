package com.dealwear.auth_service.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger APP_LOG = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;
    private final com.dealwear.auth_service.service.TokenBlacklistService tokenBlacklistService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        
        // Dùng RequestURI để kiểm tra đường dẫn an toàn hơn
        String uri = request.getRequestURI();
        if (uri != null && (uri.contains("/actuator") || uri.contains("/health") || uri.contains("/api-docs") || uri.contains("/swagger-ui"))) {
            filterChain.doFilter(request, response);
            return;
        }
        
        String jwt = null;
        String userEmail = null;

        // 1. Try to get token from Cookie first (Secure way)
        java.util.Optional<jakarta.servlet.http.Cookie> cookieAuth = com.dealwear.auth_service.util.CookieUtils.getCookie(request, "dealwear_access_token");
        if (cookieAuth.isPresent()) {
            jwt = cookieAuth.get().getValue();
        } 
        // 2. Fallback to Authorization Header (for testing or external clients like Postman)
        else {
            final String authHeader = request.getHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                jwt = authHeader.substring(7);
            }
        }

        if (jwt == null) {
            filterChain.doFilter(request, response);
            return;
        }

        // Kiểm tra xem Token đã bị đưa vào Blacklist (Đăng xuất) chưa
        if (tokenBlacklistService.isBlacklisted(jwt)) {
            logger.warn("Request bị chặn vì Token đã nằm trong Blacklist (Đã Logout)");
            filterChain.doFilter(request, response);
            return;
        }

        try {
            userEmail = jwtService.extractUsername(jwt);
            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = this.userDetailsService.loadUserByUsername(userEmail);

                if (jwtService.isTokenValid(jwt, userDetails)) {
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                    );
                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
        } catch (Exception e) {
            // Log JWT lỗi để debug, không throw để request vẫn tiếp tục (chỉ không xác thực)
            APP_LOG.warn("JWT validation failed: {}", e.getMessage());
        }
        
        filterChain.doFilter(request, response);
    }
}
