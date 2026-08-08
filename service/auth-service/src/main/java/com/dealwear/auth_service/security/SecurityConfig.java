package com.dealwear.auth_service.security;

import com.dealwear.common_lib.security.InternalTokenValidationFilter;
import com.dealwear.auth_service.oauth.CustomOAuth2UserService;
import com.dealwear.auth_service.oauth.OAuth2SuccessHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity // Bật @PreAuthorize, @Secured ở method level
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final CaptchaValidationFilter captchaValidationFilter;
    private final CustomUserDetailsService userDetailsService;
    private final CustomOAuth2UserService customOAuth2UserService;
    private final OAuth2SuccessHandler oAuth2SuccessHandler;

    @Value("${internal.token}")
    private String internalToken;

    @Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // CORS: tắt hoàn toàn ở service level — Gateway xử lý CORS duy nhất
                // Nếu bật ở cả 2 nơi → duplicate Access-Control-Allow-Origin header → browser
                // reject
                .cors(cors -> cors.disable())
                // CSRF: tắt hoàn toàn — AN TOÀN vì:
                // 1. API stateless, session policy = STATELESS (không dùng cookie/session)
                // 2. Xác thực bằng JWT Bearer token trong Authorization header
                // 3. CSRF chỉ khai thác được khi browser tự gửi cookie — JWT header không bị
                // ảnh hưởng
                // Ref: OWASP — "If your application does not use cookies, CSRF is not a risk"
                .csrf(csrf -> csrf.disable()) // NOSONAR — stateless JWT, không dùng cookie
                .authorizeHttpRequests(auth -> auth
                        // Public: đăng ký, đăng nhập, refresh token, logout, forgot/reset password,
                        // system settings
                        .requestMatchers("/v1/auth/login", "/v1/auth/register", "/v1/auth/send-otp", "/v1/auth/refresh",
                                "/v1/auth/logout", "/v1/auth/forgot-password", "/v1/auth/reset-password",
                                "/v1/auth/verify-reset-otp", "/v1/auth/verify-2fa").permitAll()
                        .requestMatchers(HttpMethod.GET, "/v1/auth/system-settings/maintenance", "/v1/auth/system-settings/general").permitAll()
                        // Public: OAuth2, Swagger, Health check, Actuator, Static files
                        .requestMatchers("/oauth2/**", "/login/**").permitAll()
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/api-docs/**").permitAll()
                        .requestMatchers("/health", "/actuator/**", "/v1/users/public/avatars/**").permitAll()
                        // ADMIN only: quản lý người dùng và cài đặt hệ thống admin
                        .requestMatchers("/v1/users", "/v1/auth/admin/**", "/v1/auth/system-settings/admin/**").hasRole("ADMIN")
                        // Tất cả endpoint còn lại: phải đăng nhập (auth/me, auth/profile, ...)
                        .anyRequest().authenticated())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(new InternalTokenValidationFilter(internalToken),
                        UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(captchaValidationFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(jakarta.servlet.http.HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.getWriter()
                                    .write("{\"success\":false,\"message\":\"Unauthorized: Please login again.\"}");
                        }))
                .oauth2Login(oauth2 -> oauth2
                        .userInfoEndpoint(userInfo -> userInfo
                                .userService(customOAuth2UserService))
                        .successHandler(oAuth2SuccessHandler)
                        .failureHandler((request, response, exception) -> {
                            String errorMessage = "Đăng nhập thất bại";
                            if (exception != null && exception.getMessage() != null) {
                                errorMessage = exception.getMessage();
                                // Nếu là OAuth2AuthenticationException, message có thể chứa chuỗi [error_code]
                                if (exception instanceof org.springframework.security.oauth2.core.OAuth2AuthenticationException oauth2Exception) {
                                    org.springframework.security.oauth2.core.OAuth2Error error = oauth2Exception
                                            .getError();
                                    if (error != null && error.getErrorCode() != null) {
                                        errorMessage = error.getErrorCode();
                                    }
                                }
                            }
                            response.sendRedirect(frontendUrl + "/login?error=" + java.net.URLEncoder
                                    .encode(errorMessage, java.nio.charset.StandardCharsets.UTF_8));
                        }));

        return http.build();
    }
}
