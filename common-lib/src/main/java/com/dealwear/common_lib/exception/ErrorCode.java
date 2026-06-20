package com.dealwear.common_lib.exception;

import org.springframework.http.HttpStatusCode;

import java.io.Serializable;

/**
 * Interface for application error codes.
 * Allows each microservice to define its own ErrorCode enum while maintaining a consistent contract.
 */
public interface ErrorCode extends Serializable {
    /**
     * Internal business error code (e.g., 1001, 2005)
     */
    int getCode();

    /**
     * Human-readable error message
     */
    String getMessage();

    /**
     * HTTP status code to return to the client
     */
    HttpStatusCode getHttpStatus();
}
