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
    private final com.dealwear.auth_service.service.SessionRedisService sessionRedisService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        
        if (isPublicPath(request.getRequestURI())) {
            filterChain.doFilter(request, response);
            return;
        }
        
        String jwt = extractJwt(request);
        if (jwt == null || isBlacklisted(jwt)) {
            filterChain.doFilter(request, response);
            return;
        }

        processAuthentication(request, response, filterChain, jwt);
    }

    private boolean isPublicPath(String uri) {
        return uri != null && (uri.contains("/actuator") || uri.contains("/health") || uri.contains("/api-docs") || uri.contains("/swagger-ui"));
    }

    private String extractJwt(HttpServletRequest request) {
        return com.dealwear.auth_service.util.CookieUtils.getCookie(request, "dealwear_access_token")
                .map(jakarta.servlet.http.Cookie::getValue)
                .orElseGet(() -> {
                    String authHeader = request.getHeader("Authorization");
                    if (authHeader != null && authHeader.startsWith("Bearer ")) {
                        return authHeader.substring(7);
                    }
                    return null;
                });
    }

    private boolean isBlacklisted(String jwt) {
        if (tokenBlacklistService.isBlacklisted(jwt)) {
            APP_LOG.warn("Token is blacklisted");
            return true;
        }
        return false;
    }

    private void processAuthentication(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain, String jwt) throws ServletException, IOException {
        try {
            String userEmail = jwtService.extractUsername(jwt);
            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                authenticateUser(request, response, filterChain, jwt, userEmail);
                return;
            }
        } catch (Exception e) {
            APP_LOG.warn("JWT validation failed: {}", e.getMessage());
        }
        filterChain.doFilter(request, response);
    }

    private void authenticateUser(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain, String jwt, String userEmail) throws ServletException, IOException {
        String sessionId = jwtService.extractClaim(jwt, claims -> claims.get("sessionId", String.class));
        
        if (sessionId == null || !sessionRedisService.isSessionActive(sessionId)) {
            APP_LOG.warn("Session is revoked or expired: {}", sessionId);
            filterChain.doFilter(request, response);
            return;
        }

        UserDetails userDetails = this.userDetailsService.loadUserByUsername(userEmail);
        if (jwtService.isTokenValid(jwt, userDetails)) {
            UsernamePasswordAuthenticationToken authToken = createAuthToken(request, userDetails);
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }
        filterChain.doFilter(request, response);
    }

    private UsernamePasswordAuthenticationToken createAuthToken(HttpServletRequest request, UserDetails userDetails) {
        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.getAuthorities());
        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        return authToken;
    }
}
