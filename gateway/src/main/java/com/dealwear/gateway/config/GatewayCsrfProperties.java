package com.dealwear.gateway.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Toggle CSRF and configure cookie attributes for SPA (React) clients.
 */
@Component
@ConfigurationProperties(prefix = "gateway.security.csrf")
@Getter
@Setter
public class GatewayCsrfProperties {

    /**
     * Enable CSRF protection at the gateway (recommended for production cookie auth).
     */
    private boolean enabled = true;

    /**
     * SameSite for the XSRF-TOKEN cookie. Use Lax for same-site nginx proxy; None requires Secure.
     */
    private String cookieSameSite = "Lax";
}
