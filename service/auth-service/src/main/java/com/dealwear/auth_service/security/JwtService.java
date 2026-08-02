package com.dealwear.auth_service.security;

import io.jsonwebtoken.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
@RequiredArgsConstructor
public class JwtService {

    private final SecretKey jwtSecretKey;
    private static final String CLAIM_SESSION_ID = "sessionId";

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public String extractSessionId(String token) {
        return extractClaim(token, claims -> claims.get(CLAIM_SESSION_ID, String.class));
    }

    public String generateToken(UserDetails userDetails, String sessionId) {
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put(CLAIM_SESSION_ID, sessionId);
        return generateToken(extraClaims, userDetails);
    }

    public String extractJti(String token) {
        return extractClaim(token, Claims::getId);
    }

    public String generateToken(
            Map<String, Object> extraClaims,
            UserDetails userDetails
    ) {
        Map<String, Object> safeClaims = new HashMap<>();

        if (userDetails instanceof CustomUserDetails customUserDetails) {
            var user = customUserDetails.getUser();
            safeClaims.put("role", user.getRole());
            safeClaims.put("userId", user.getId());
        }

        if (extraClaims.containsKey(CLAIM_SESSION_ID)) {
            safeClaims.put(CLAIM_SESSION_ID, extraClaims.get(CLAIM_SESSION_ID));
        }

        return Jwts.builder()
                .id(java.util.UUID.randomUUID().toString())
                .claims(safeClaims)
                .subject(userDetails.getUsername())
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(jwtSecretKey, Jwts.SIG.HS256)
                .compact();
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    public long getRemainingTime(String token) {
        try {
            Date expiration = extractExpiration(token);
            long remaining = expiration.getTime() - System.currentTimeMillis();
            return Math.max(remaining, 0);
        } catch (Exception e) {
            return 0;
        }
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(jwtSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
