package com.dealwear.notification.config;

import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;

@Component
public class JwtHandshakeInterceptor implements HandshakeInterceptor {

    public static final String JWT_TOKEN_KEY = "jwt_token";
    private static final String ACCESS_TOKEN_COOKIE = "dealwear_access_token";

    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response, 
                                   WebSocketHandler wsHandler, Map<String, Object> attributes) {
        if (request instanceof ServletServerHttpRequest servletRequest) {
            HttpServletRequest httpServletRequest = servletRequest.getServletRequest();
            
            String token = extractFromCookies(httpServletRequest.getCookies());
            if (token == null) {
                token = extractFromQuery(httpServletRequest.getQueryString());
            }
            if (token != null) {
                attributes.put(JWT_TOKEN_KEY, token);
            }
        }
        return true;
    }

    private String extractFromCookies(Cookie[] cookies) {
        if (cookies == null) return null;
        for (Cookie cookie : cookies) {
            if (ACCESS_TOKEN_COOKIE.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }

    private String extractFromQuery(String query) {
        if (query == null || query.isBlank()) return null;
        for (String param : query.split("&")) {
            String[] pair = param.split("=");
            if (pair.length == 2 && ("token".equals(pair[0]) || "access_token".equals(pair[0]))) {
                return pair[1];
            }
        }
        return null;
    }

    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response, 
                               WebSocketHandler wsHandler, Exception exception) {
        // No action required after handshake because authentication is handled in beforeHandshake
    }
}

