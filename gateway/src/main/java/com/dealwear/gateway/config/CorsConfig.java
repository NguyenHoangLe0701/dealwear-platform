package com.dealwear.gateway.config;

/**
 * CORS is configured via application.properties (spring.cloud.gateway.globalcors).
 * 
 * IMPORTANT: DO NOT add a CorsWebFilter bean here.
 * Having both CorsWebFilter AND globalcors in properties causes
 * duplicate Access-Control-Allow-Origin headers → browser rejects the response.
 * 
 * Single source of truth: application.properties
 */
// @Configuration — intentionally removed to prevent duplicate CORS headers
public class CorsConfig {
    // Kept as placeholder to document the decision.
    // See gateway application.properties for CORS configuration.
}