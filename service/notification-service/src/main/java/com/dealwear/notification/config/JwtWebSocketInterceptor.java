package com.dealwear.notification.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.lang.Nullable;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Collections;
import java.util.Date;
import java.util.List;

@Component
@Slf4j
public class JwtWebSocketInterceptor implements ChannelInterceptor {

    @Value("${jwt.secret}")
    private String secretKey;

    @Override
    @Nullable
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        if (message == null) {
            return null;
        }

        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            String token = extractToken(accessor);
            if (token == null || token.isBlank()) {
                if (accessor.getSessionAttributes() != null && accessor.getSessionAttributes().containsKey("jwt_token")) {
                    token = (String) accessor.getSessionAttributes().get("jwt_token");
                }
            }

            if (token == null || token.isBlank()) {
                log.warn("❌ WebSocket connection attempt rejected: Token is missing");
                throw new IllegalArgumentException("Token is missing");
            }
            validateAndAuthenticate(token, accessor);
        }
        return message;
    }

    @Nullable
    private String extractToken(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        List<String> tokenParams = accessor.getNativeHeader("token");
        if (tokenParams != null && !tokenParams.isEmpty()) {
            return tokenParams.get(0);
        }
        return null;
    }

    private void validateAndAuthenticate(String token, StompHeaderAccessor accessor) {
        try {
            SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secretKey));
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            if (claims.getExpiration().before(new Date())) {
                log.warn("❌ WebSocket connection attempt rejected: Token has expired");
                throw new IllegalArgumentException("Token has expired");
            }

            String username = claims.getSubject();
            log.info("🎯 WebSocket user authenticated successfully: {}", username);

            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    username, null, Collections.emptyList()
                );
            accessor.setUser(auth);
        } catch (Exception e) {
            log.warn("❌ WebSocket connection attempt rejected: Invalid Token. Reason: {}", e.getMessage());
            throw new IllegalArgumentException("Invalid Token");
        }
    }
}
