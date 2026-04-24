package com.dealwear.common_lib.exception;

import lombok.Getter;

/**
 * Base business exception for the DealWear platform.
 * Uses ErrorCode to define the error context.
 */
@Getter
public class AppException extends RuntimeException {
    private final ErrorCode errorCode;

    public AppException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public AppException(ErrorCode errorCode, String customMessage) {
        super(customMessage);
        this.errorCode = errorCode;
    }
}
