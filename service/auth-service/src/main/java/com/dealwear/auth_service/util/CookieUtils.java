package com.dealwear.auth_service.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Optional;

@Component
public class CookieUtils {

    public static Optional<Cookie> getCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null && cookies.length > 0) {
            return Arrays.stream(cookies)
                    .filter(c -> c.getName().equals(name))
                    .findFirst();
        }
        return Optional.empty();
    }

    public static void addCookie(HttpServletResponse response, String name, String value, long maxAge) {
        // Production-ready cookie configuration using Spring's ResponseCookie
        // Note: For SameSite=None, Secure must be true.
        // For localhost testing, browsers allow SameSite=Lax without Secure.
        // We use Lax to allow cross-origin requests from localhost frontend to Gateway.
        org.springframework.http.ResponseCookie cookie = org.springframework.http.ResponseCookie.from(name, value)
                .path("/")
                .httpOnly(true)
                .secure(false) // Set to true in production with HTTPS
                .sameSite("Lax") // 'None' for cross-domain prod, 'Lax' for localhost
                .maxAge(maxAge)
                .build();
        response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, cookie.toString());
    }

    public static void deleteCookie(HttpServletRequest request, HttpServletResponse response, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null && cookies.length > 0) {
            Arrays.stream(cookies)
                    .filter(c -> c.getName().equals(name))
                    .findFirst()
                    .ifPresent(cookie -> {
                        org.springframework.http.ResponseCookie responseCookie = org.springframework.http.ResponseCookie.from(name, "")
                                .path("/")
                                .httpOnly(true)
                                .secure(false) // Set to true in prod
                                .sameSite("Lax") // Set to 'None' in prod if cross-domain
                                .maxAge(0)
                                .build();
                        response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, responseCookie.toString());
                    });
        }
    }
}
