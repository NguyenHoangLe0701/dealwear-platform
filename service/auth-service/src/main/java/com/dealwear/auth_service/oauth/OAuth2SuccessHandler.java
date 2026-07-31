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

        // Set HttpOnly Cookies
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_access_token", accessToken, jwtExpiration / 1000);
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_refresh_token", refreshToken.getToken(), refreshExpiration / 1000);

        // Redirect back to frontend with token parameter as fallback
        String targetUrl = org.springframework.web.util.UriComponentsBuilder.fromUriString(frontendUrl + "/oauth2/redirect")
                .queryParam("token", accessToken)
                .build().toUriString();
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}

