package com.dealwear.product_service.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecondhandItemRequest {
    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(max = 120, message = "Tên sản phẩm không được vượt quá 120 ký tự")
    private String name;

    @NotBlank(message = "Tên người bán không được để trống")
    @Size(max = 80, message = "Tên người bán không được vượt quá 80 ký tự")
    private String sellerName;

    @NotBlank(message = "Email người bán không được để trống")
    @Email(message = "Email không hợp lệ")
    private String sellerEmail;

    @NotBlank(message = "Danh mục không được để trống")
    private String category;

    @NotNull(message = "Độ mới không được để trống")
    @Min(value = 1, message = "Độ mới tối thiểu là 1%")
    @Max(value = 100, message = "Độ mới tối đa là 100%")
    private Integer conditionPercent;

    @NotNull(message = "Giá mong muốn không được để trống")
    @Min(value = 0, message = "Giá không được âm")
    private BigDecimal price;

    @NotNull(message = "Giá gốc không được để trống")
    @Min(value = 0, message = "Giá gốc không được âm")
    private BigDecimal originalPrice;

    @Size(max = 2000, message = "Đường dẫn hình ảnh quá dài")
    private String imageUrl;

    private List<String> imageUrls;

    @Size(max = 1500, message = "Mô tả không được vượt quá 1500 ký tự")
    private String description;
}
