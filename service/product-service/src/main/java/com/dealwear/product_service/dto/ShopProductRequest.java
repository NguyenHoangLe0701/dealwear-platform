package com.dealwear.product_service.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Request DTO for creating/updating a Shop Product.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShopProductRequest {

    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(max = 255)
    private String name;

    @Size(max = 5000)
    private String description;

    @Size(max = 5000)
    private String imageUrl;

    private List<String> gallery;

    @NotNull(message = "Giá shop không được để trống")
    @DecimalMin(value = "0.0", message = "Giá phải >= 0")
    private BigDecimal shopPrice;

    @NotNull(message = "Giá DealWear không được để trống")
    @DecimalMin(value = "0.0", message = "Giá phải >= 0")
    private BigDecimal dealwearPrice;

    private String category;
    private List<String> sizes;
    private List<String> colors;
    private String status;
    private LocalDateTime createdAt;
}
