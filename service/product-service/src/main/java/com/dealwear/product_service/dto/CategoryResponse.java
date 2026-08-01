package com.dealwear.product_service.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Response DTO cho danh mục sản phẩm.
 * Bao gồm danh sách con (children) để build cây phân cấp ở frontend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryResponse implements Serializable {

    @JsonFormat(shape = JsonFormat.Shape.STRING)
    private Long id;

    private String name;
    private String slug;
    private String description;
    private String imageUrl;

    /** ID danh mục cha (null = root) */
    @JsonFormat(shape = JsonFormat.Shape.STRING)
    private Long parentId;

    private String parentName;

    /** Thứ tự hiển thị */
    private int displayOrder;

    @JsonProperty("isActive")
    private boolean isActive;

    @JsonProperty("active")
    public boolean isActive() {
        return isActive;
    }

    /** Số sản phẩm APPROVED trong danh mục này */
    private long productCount;

    /** Danh mục con (chỉ có khi gọi /tree endpoint) */
    private List<CategoryResponse> children;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
