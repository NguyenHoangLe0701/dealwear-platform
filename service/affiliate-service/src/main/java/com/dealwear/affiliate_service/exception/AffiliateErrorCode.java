package com.dealwear.affiliate_service.exception;

import com.dealwear.common_lib.exception.ErrorCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

/**
 * Error codes specific to the Affiliate Service.
 */
@Getter
public enum AffiliateErrorCode implements ErrorCode {
    CAMPAIGN_NOT_FOUND(2001, "Affiliate campaign not found", HttpStatus.NOT_FOUND),
    INVALID_CAMPAIGN_DATA(2002, "Invalid campaign data", HttpStatus.BAD_REQUEST),
    UNAUTHORIZED(1006, "Unauthorized access", HttpStatus.UNAUTHORIZED),
    FORBIDDEN(1007, "Forbidden access", HttpStatus.FORBIDDEN);

    private final int code;
    private final String message;
    private final HttpStatusCode httpStatus;

    AffiliateErrorCode(int code, String message, HttpStatusCode httpStatus) {
        this.code = code;
        this.message = message;
        this.httpStatus = httpStatus;
    }
}
