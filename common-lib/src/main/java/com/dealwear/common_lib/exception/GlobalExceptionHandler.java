package com.dealwear.common_lib.exception;

import com.dealwear.common_lib.dto.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.util.Map;
import java.util.HashMap;
import org.springframework.validation.FieldError;

/**
 * Base global exception handler.
 * Microservices can extend this class or import it to have standardized error responses.
 */
@ControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(value = Exception.class)
    public ResponseEntity<ApiResponse<Void>> handlingRuntimeException(Exception exception) {
        if (exception.getClass().getSimpleName().contains("NoResourceFoundException")) {
            log.warn("Resource not found (404): {}", exception.getMessage());
            ApiResponse<Void> apiResponse = ApiResponse.error(
                    CommonErrorCode.NOT_FOUND.getCode(),
                    CommonErrorCode.NOT_FOUND.getMessage()
            );
            return ResponseEntity.status(CommonErrorCode.NOT_FOUND.getHttpStatus()).body(apiResponse);
        }
        log.error("Unhandled RuntimeException: ", exception);
        ApiResponse<Void> apiResponse = ApiResponse.error(
                CommonErrorCode.UNCATEGORIZED_EXCEPTION.getCode(),
                CommonErrorCode.UNCATEGORIZED_EXCEPTION.getMessage()
        );

        return ResponseEntity.status(CommonErrorCode.UNCATEGORIZED_EXCEPTION.getHttpStatus()).body(apiResponse);
    }

    @ExceptionHandler(value = AppException.class)
    public ResponseEntity<ApiResponse<Void>> handlingAppException(AppException exception) {
        ErrorCode errorCode = exception.getErrorCode();
        ApiResponse<Void> apiResponse = ApiResponse.error(errorCode.getCode(), exception.getMessage());

        return ResponseEntity.status(errorCode.getHttpStatus()).body(apiResponse);
    }

    @ExceptionHandler(value = MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handlingValidation(MethodArgumentNotValidException exception) {
        Map<String, String> errors = new HashMap<>();
        exception.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });

        ApiResponse<Object> apiResponse = ApiResponse.<Object>builder()
                .code(CommonErrorCode.BAD_REQUEST.getCode())
                .message("Validation failed")
                .data(errors)
                .build();

        return ResponseEntity.status(CommonErrorCode.BAD_REQUEST.getHttpStatus()).body(apiResponse);
    }

    @ExceptionHandler(value = org.springframework.security.access.AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handlingAccessDeniedException(org.springframework.security.access.AccessDeniedException exception) {
        log.warn("Access Denied: {}", exception.getMessage());
        ApiResponse<Void> apiResponse = ApiResponse.error(
                CommonErrorCode.FORBIDDEN.getCode(),
                CommonErrorCode.FORBIDDEN.getMessage()
        );

        return ResponseEntity.status(CommonErrorCode.FORBIDDEN.getHttpStatus()).body(apiResponse);
    }

    @ExceptionHandler(value = org.springframework.security.core.AuthenticationException.class)
    public ResponseEntity<ApiResponse<Void>> handlingAuthenticationException(org.springframework.security.core.AuthenticationException exception) {
        log.warn("Authentication failed: {}", exception.getMessage());
        ApiResponse<Void> apiResponse = ApiResponse.error(
                CommonErrorCode.UNAUTHENTICATED.getCode(),
                CommonErrorCode.UNAUTHENTICATED.getMessage()
        );

        return ResponseEntity.status(CommonErrorCode.UNAUTHENTICATED.getHttpStatus()).body(apiResponse);
    }

    @ExceptionHandler(value = jakarta.validation.ConstraintViolationException.class)
    public ResponseEntity<ApiResponse<Void>> handlingConstraintViolationException(jakarta.validation.ConstraintViolationException exception) {
        log.warn("Constraint Violation: {}", exception.getMessage());
        ApiResponse<Void> apiResponse = ApiResponse.error(
                CommonErrorCode.BAD_REQUEST.getCode(),
                exception.getMessage()
        );

        return ResponseEntity.status(CommonErrorCode.BAD_REQUEST.getHttpStatus()).body(apiResponse);
    }
}
