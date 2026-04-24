package com.dealwear.common_lib.dto;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

/**
 * Standard pagination response wrapper.
 *
 * @param <T> The type of the items in the list.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PageResponse<T> {
    int code;
    String message;
    List<T> data;
    long totalElements;
    int totalPages;
    int page;
    int size;

    public static <T> PageResponse<T> success(List<T> data, long totalElements, int totalPages, int page, int size) {
        return PageResponse.<T>builder()
                .code(1000)
                .message("Success")
                .data(data)
                .totalElements(totalElements)
                .totalPages(totalPages)
                .page(page)
                .size(size)
                .build();
    }
}
