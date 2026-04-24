package com.dealwear.auth_service.exception;

import com.dealwear.common_lib.exception.GlobalExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Global exception handler for Auth Service.
 * Inherits standard error handling from common-lib.
 */
@RestControllerAdvice
public class AuthExceptionHandler extends GlobalExceptionHandler {
}
