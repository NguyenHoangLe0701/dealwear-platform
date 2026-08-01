package com.dealwear.notification.exception;

import com.dealwear.common_lib.exception.GlobalExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Global exception handler for Notification Service.
 * Inherits standardized ApiResponse error handling from common-lib.
 */
@RestControllerAdvice
public class NotificationExceptionHandler extends GlobalExceptionHandler {
}
