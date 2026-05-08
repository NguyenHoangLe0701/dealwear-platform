package com.dealwear.user_service.exception;

import com.dealwear.common_lib.exception.ErrorCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

/**
 * Error codes specific to the User Service.
 */
@Getter
public enum UserErrorCode implements ErrorCode {
    USER_NOT_FOUND(3001, "User not found", HttpStatus.NOT_FOUND),
    PROFILE_NOT_FOUND(3002, "User profile not found", HttpStatus.NOT_FOUND),
    UNAUTHORIZED(1006, "Unauthorized access", HttpStatus.UNAUTHORIZED),
    FORBIDDEN(1007, "Forbidden access", HttpStatus.FORBIDDEN),
    CANNOT_DELETE_SELF(3003, "Cannot delete yourself", HttpStatus.BAD_REQUEST);

    private final int code;
    private final String message;
    private final HttpStatusCode httpStatus;

    UserErrorCode(int code, String message, HttpStatusCode httpStatus) {
        this.code = code;
        this.message = message;
        this.httpStatus = httpStatus;
    }
}
