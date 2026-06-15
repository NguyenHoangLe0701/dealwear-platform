package com.dealwear.common_lib.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

/**
 * Error codes specific to the Auth Service, now standardized in common-lib.
 */
@Getter
public enum AuthErrorCode implements ErrorCode {
    INVALID_TOKEN(401, "Mã xác thực không hợp lệ hoặc đã hết hạn", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1006, "Unauthorized access", HttpStatus.UNAUTHORIZED),
    FORBIDDEN(1007, "Forbidden access", HttpStatus.FORBIDDEN),
    NOT_FOUND(1005, "Resource not found", HttpStatus.NOT_FOUND),
    BAD_REQUEST(1008, "Bad request", HttpStatus.BAD_REQUEST),
    EMAIL_TAKEN(1002, "Email is already taken!", HttpStatus.BAD_REQUEST),
    INVALID_CREDENTIALS(1003, "Tài khoản hoặc mật khẩu không chính xác", HttpStatus.UNAUTHORIZED),
    TOKEN_EXPIRED(1004, "Token đã hết hạn", HttpStatus.UNAUTHORIZED),
    REFRESH_TOKEN_REUSE(1010, "Phát hiện sử dụng lại refresh token. Tất cả phiên đăng nhập đã bị thu hồi vì lý do bảo mật.", HttpStatus.UNAUTHORIZED),
    USER_ALREADY_EXISTS(1002, "Người dùng đã tồn tại", HttpStatus.BAD_REQUEST),
    INVALID_CAPTCHA(1009, "Xác thực Captcha không hợp lệ", HttpStatus.BAD_REQUEST),
    INVALID_OTP(1011, "Mã OTP không hợp lệ hoặc đã hết hạn", HttpStatus.BAD_REQUEST),
    ACCOUNT_LOCKED(1012, "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.", HttpStatus.FORBIDDEN),
    ACCOUNT_DELETED(1013, "Tài khoản không tồn tại hoặc đã bị xóa.", HttpStatus.NOT_FOUND),
    SYSTEM_ERROR(1000, "Lỗi hệ thống, vui lòng thử lại sau", HttpStatus.INTERNAL_SERVER_ERROR);

    private final int code;
    private final String message;
    private final HttpStatusCode httpStatus;

    AuthErrorCode(int code, String message, HttpStatusCode httpStatus) {
        this.code = code;
        this.message = message;
        this.httpStatus = httpStatus;
    }
}
