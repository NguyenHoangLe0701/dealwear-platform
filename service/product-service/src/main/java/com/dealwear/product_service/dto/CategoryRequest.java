package com.dealwear.product_service.dto;

import jakarta.validation.constraints.*;
import lombok.*;

/**
 * Request DTO để tạo / cập nhật danh mục sản phẩm.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryRequest {

    @NotBlank(message = "Tên danh mục không được để trống")
    @Size(max = 100)
    private String name;

    /** Tự động generate từ name nếu để trống */
    @Size(max = 120)
    private String slug;

    @Size(max = 2000)
    private String description;

    @Size(max = 1000)
    private String imageUrl;

    /** ID danh mục cha, null = root */
    private Long parentId;

    private int displayOrder;

    @Builder.Default
    private boolean isActive = true;
}
