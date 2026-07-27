package com.dealwear.common_lib.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Filter to verify request integrity between services (Zero-Trust security).
 * Blocks any direct HTTP requests bypassing the API Gateway.
 */
public class InternalTokenValidationFilter extends OncePerRequestFilter {

    private final String internalToken;

    public InternalTokenValidationFilter(String internalToken) {
        this.internalToken = internalToken;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        // Skip internal token validation for public infrastructure paths (health checks, actuator, apidocs)
        if (isExemptPath(path)) {
            filterChain.doFilter(request, response);
            return;
        }

        String requestToken = request.getHeader("X-Internal-Token");

        if (internalToken == null || internalToken.isEmpty() || !internalToken.equals(requestToken)) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"success\":false,\"message\":\"Forbidden: Direct service call bypass is blocked. Request must go through API Gateway.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean isExemptPath(String path) {
        return path.contains("/actuator") ||
               path.contains("/health") ||
               path.contains("/api-docs") ||
               path.contains("/swagger-ui") ||
               path.contains("/v3/api-docs") ||
               path.contains("/oauth2") ||
               path.contains("/login");
    }
}
