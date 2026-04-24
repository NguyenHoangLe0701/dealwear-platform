package com.dealwear.common_lib.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;
import lombok.experimental.FieldDefaults;

/**
 * Standard API response wrapper for all microservices.
 *
 * @param <T> The type of the data payload.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {
    /**
     * Internal business code (matching ErrorCode.getCode())
     */
    @Builder.Default
    int code = 1000;

    /**
     * Human-readable status message
     */
    String message;

    /**
     * The actual response data
     */
    T data;

    /**
     * Quick success helper
     */
    public static <T> ApiResponse<T> success(T data) {
        return ApiResponse.<T>builder()
                .code(1000)
                .message("Success")
                .data(data)
                .build();
    }

    /**
     * Quick error helper
     */
    public static <T> ApiResponse<T> error(int code, String message) {
        return ApiResponse.<T>builder()
                .code(code)
                .message(message)
                .build();
    }
}
