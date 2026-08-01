package com.dealwear.product_service.exception;

import com.dealwear.common_lib.exception.GlobalExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Global exception handler for Product Service.
 * Inherits standardized ApiResponse error handling from common-lib.
 */
@RestControllerAdvice
public class ProductExceptionHandler extends GlobalExceptionHandler {
}
