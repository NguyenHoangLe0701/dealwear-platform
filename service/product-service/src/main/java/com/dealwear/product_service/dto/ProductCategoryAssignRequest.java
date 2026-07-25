package com.dealwear.product_service.dto;

import lombok.*;

import java.util.List;

/**
 * Request DTO để gán / cập nhật danh mục cho sản phẩm.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProductCategoryAssignRequest {

    /** Danh sách ID danh mục cần gán (thay thế hoàn toàn) */
    private List<Long> categoryIds;
}
