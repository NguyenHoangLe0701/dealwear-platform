package com.dealwear.auth_service.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Optional;

@Component
public class CookieUtils {

    private static boolean secureCookie;
    private static String sameSiteConfig;

    @org.springframework.beans.factory.annotation.Value("${app.cookie.secure:false}")
    public void setSecureCookie(boolean secureCookie) {
        updateSecureCookie(secureCookie);
    }

    private static synchronized void updateSecureCookie(boolean secureCookie) {
        CookieUtils.secureCookie = secureCookie;
    }

    @org.springframework.beans.factory.annotation.Value("${app.cookie.samesite:Lax}")
    public void setSameSiteConfig(String sameSiteConfig) {
        updateSameSiteConfig(sameSiteConfig);
    }

    @org.springframework.beans.factory.annotation.Value("${spring.profiles.active:dev}")
    private String activeProfile;

    @jakarta.annotation.PostConstruct
    public void validateProductionCookieSettings() {
        boolean isProd = "prod".equalsIgnoreCase(activeProfile) || "production".equalsIgnoreCase(activeProfile);
        if (isProd && !secureCookie) {
            throw new IllegalStateException(
                    "NGHIÊM TRỌNG: COOKIE_SECURE phải là true trên môi trường Production (HTTPS)! " +
                    "Hãy đặt biến môi trường COOKIE_SECURE=true.");
        }
    }

    private static synchronized void updateSameSiteConfig(String sameSiteConfig) {
        CookieUtils.sameSiteConfig = sameSiteConfig;
    }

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
        String sameSite = (sameSiteConfig != null && !sameSiteConfig.isBlank()) ? sameSiteConfig : "Lax";
        org.springframework.http.ResponseCookie cookie = org.springframework.http.ResponseCookie.from(name, value)
                .path("/")
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite(sameSite)
                .maxAge(maxAge)
                .build();
        response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, cookie.toString());
    }


    public static void deleteCookie(HttpServletRequest request, HttpServletResponse response, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null && cookies.length > 0) {
            String sameSite = name.contains("token") ? "Strict" : sameSiteConfig;
            Arrays.stream(cookies)
                    .filter(c -> c.getName().equals(name))
                    .findFirst()
                    .ifPresent(cookie -> {
                        org.springframework.http.ResponseCookie responseCookie = org.springframework.http.ResponseCookie.from(name, "")
                                .path("/")
                                .httpOnly(true)
                                .secure(secureCookie)
                                .sameSite(sameSite)
                                .maxAge(0)
                                .build();
                        response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, responseCookie.toString());
                    });
        }
    }
}
