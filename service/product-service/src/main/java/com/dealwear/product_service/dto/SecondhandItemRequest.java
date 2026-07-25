package com.dealwear.product_service.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecondhandItemRequest {
    @NotBlank(message = "Tên sản phẩm không được để trống")
    private String name;

    @NotBlank(message = "Tên người bán không được để trống")
    private String sellerName;

    @NotBlank(message = "Email người bán không được để trống")
    private String sellerEmail;

    @NotBlank(message = "Danh mục không được để trống")
    private String category;

    @NotNull(message = "Độ mới không được để trống")
    @Min(value = 1, message = "Độ mới tối thiểu là 1%")
    private Integer conditionPercent;

    @NotNull(message = "Giá mong muốn không được để trống")
    @Min(value = 0, message = "Giá không được âm")
    private BigDecimal price;

    @NotNull(message = "Giá gốc không được để trống")
    @Min(value = 0, message = "Giá gốc không được âm")
    private BigDecimal originalPrice;

    private String imageUrl;

    private String description;
}
