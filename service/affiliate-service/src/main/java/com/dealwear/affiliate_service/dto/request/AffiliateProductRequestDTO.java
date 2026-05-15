package com.dealwear.affiliate_service.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AffiliateProductRequestDTO {

    @NotBlank(message = "Tên sản phẩm không được để trống")
    @jakarta.validation.constraints.Size(max = 255, message = "Tên sản phẩm quá dài")
    private String name;

    private String sku;

    private String description;

    @jakarta.validation.constraints.NotNull(message = "Giá sản phẩm là bắt buộc")
    @jakarta.validation.constraints.Positive(message = "Giá sản phẩm phải là số dương")
    private BigDecimal price;

    @jakarta.validation.constraints.PositiveOrZero(message = "Giá gốc phải là số dương hoặc 0")
    private BigDecimal originalPrice;

    @Min(value = 0, message = "Chiết khấu không được âm")
    @jakarta.validation.constraints.Max(value = 100, message = "Chiết khấu tối đa 100%")
    private Integer discount;

    @jakarta.validation.constraints.PositiveOrZero(message = "Hoa hồng không được âm")
    private Double commission;

    @NotBlank(message = "Danh mục không được để trống")
    private String category;

    private String brand;

    @Min(value = 0, message = "Số lượng tồn kho không được âm")
    private Integer stock;

    @org.hibernate.validator.constraints.URL(message = "Đường dẫn ảnh không hợp lệ")
    private String imageUrl;

    @NotBlank(message = "Link Affiliate không được để trống")
    @org.hibernate.validator.constraints.URL(message = "Link Affiliate không hợp lệ")
    private String affiliateLink;

    @NotBlank(message = "Trạng thái không được để trống")
    private String status;
}
