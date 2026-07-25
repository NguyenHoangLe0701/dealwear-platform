package com.dealwear.product_service.config;

import com.dealwear.common_lib.security.InternalTokenValidationFilter;
import com.dealwear.common_lib.security.RoleHeaderAuthenticationFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Value("${internal.token}")
    private String internalToken;

    @Bean
    @SuppressWarnings("java:S4502") // CSRF is disabled because this is a stateless REST API using JWT
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/**", "/health", "/api-docs/**", "/swagger-ui/**").permitAll()
                .requestMatchers("/v1/products/admin/**", "/v1/admin/**").hasRole("ADMIN")
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/v1/products/**", "/v1/search/**").permitAll()
                .requestMatchers("/v1/products/partner-shops/crawl-webhook").permitAll()
                .requestMatchers("/v1/ai/**").authenticated()
                .anyRequest().authenticated()
            )
            .addFilterBefore(new InternalTokenValidationFilter(internalToken), UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(new RoleHeaderAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
