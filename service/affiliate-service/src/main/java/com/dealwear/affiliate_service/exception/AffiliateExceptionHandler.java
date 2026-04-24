package com.dealwear.affiliate_service.exception;

import com.dealwear.common_lib.exception.GlobalExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Global exception handler for Affiliate Service.
 * Inherits standard error handling from common-lib.
 */
@RestControllerAdvice
public class AffiliateExceptionHandler extends GlobalExceptionHandler {
}
