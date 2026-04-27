package com.dealwear.auth_service.oauth;

import com.dealwear.auth_service.entity.RefreshToken;
import com.dealwear.auth_service.security.CustomUserDetails;
import com.dealwear.auth_service.security.JwtService;
import com.dealwear.auth_service.service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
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


    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        
        String accessToken = jwtService.generateToken(userDetails);
        RefreshToken refreshToken = authService.createRefreshToken(userDetails.getUser().getId());

        // Redirect back to frontend with tokens
        // Normally, you would use a short-lived auth code or set a cookie, but passing token via URL is a simpler approach for now.
        String targetUrl = "http://localhost:5173/oauth2/redirect?token=" + accessToken + "&refreshToken=" + refreshToken.getToken();
        
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
