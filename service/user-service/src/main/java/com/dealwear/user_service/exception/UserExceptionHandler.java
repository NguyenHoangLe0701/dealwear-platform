package com.dealwear.user_service.exception;

import com.dealwear.common_lib.exception.GlobalExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Global exception handler for User Service.
 * Inherits standard error handling from common-lib.
 */
@RestControllerAdvice
public class UserExceptionHandler extends GlobalExceptionHandler {
}
