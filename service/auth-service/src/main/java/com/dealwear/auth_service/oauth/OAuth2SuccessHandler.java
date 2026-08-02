package com.dealwear.auth_service.oauth;

import com.dealwear.auth_service.entity.RefreshToken;
import com.dealwear.auth_service.security.CustomUserDetails;
import com.dealwear.auth_service.security.JwtService;
import com.dealwear.auth_service.service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtService jwtService;
    private final AuthService authService;

    public OAuth2SuccessHandler(JwtService jwtService, @org.springframework.context.annotation.Lazy AuthService authService) {
        this.jwtService = jwtService;
        this.authService = authService;
    }

    @org.springframework.beans.factory.annotation.Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @org.springframework.beans.factory.annotation.Value("${spring.profiles.active:dev}")
    private String activeProfile;

    @org.springframework.beans.factory.annotation.Value("${jwt.expiration}")
    private long jwtExpiration;

    @org.springframework.beans.factory.annotation.Value("${jwt.refresh.expiration}")
    private long refreshExpiration;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        
        String sessionId = io.hypersistence.tsid.TSID.fast().toString();
        String accessToken = jwtService.generateToken(userDetails, sessionId);
        RefreshToken refreshToken = authService.createRefreshToken(userDetails.getUser());

        // Record OAuth2 session
        authService.recordSession(userDetails.getUser(), request.getRemoteAddr(), request.getHeader("User-Agent"), sessionId);

        // Set HttpOnly Cookies (Works for all environments)
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_access_token", accessToken, jwtExpiration / 1000);
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_refresh_token", refreshToken.getToken(), refreshExpiration / 1000);

        org.springframework.web.util.UriComponentsBuilder uriBuilder = 
                org.springframework.web.util.UriComponentsBuilder.fromUriString(frontendUrl + "/oauth2/redirect");

        // Only append token in URL for local development (cross-port 5173 vs 8082 fallback).
        // On production, strictly rely on HttpOnly Cookies (same domain).
        boolean isProd = "prod".equalsIgnoreCase(activeProfile) || "production".equalsIgnoreCase(activeProfile);
        if (!isProd) {
            uriBuilder.queryParam("token", accessToken);
        }

        String targetUrl = uriBuilder.build().toUriString();
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}

