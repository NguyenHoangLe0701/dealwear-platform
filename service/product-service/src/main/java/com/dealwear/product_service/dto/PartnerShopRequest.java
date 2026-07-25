package com.dealwear.product_service.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Request DTO for creating/updating a Partner Shop.
 * Prevents mass assignment (SonarQube S6809).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PartnerShopRequest {

    @NotBlank(message = "Tên shop không được để trống")
    @Size(max = 255, message = "Tên shop tối đa 255 ký tự")
    private String name;

    @Size(max = 5000, message = "Mô tả tối đa 5000 ký tự")
    private String description;

    @Size(max = 500)
    private String logo;

    @Size(max = 500)
    private String coverImage;

    @NotBlank(message = "Danh mục không được để trống")
    private String category;

    @Size(max = 20)
    private String contactPhone;

    @Size(max = 500)
    private String contactZalo;

    @Size(max = 500)
    private String contactMessenger;

    @Size(max = 500)
    private String website;

    @Size(max = 500)
    private String address;

    @NotNull(message = "% Markup không được để trống")
    @DecimalMin(value = "0.0", message = "% Markup phải >= 0")
    @DecimalMax(value = "100.0", message = "% Markup phải <= 100")
    private BigDecimal commissionRate;

    @Size(max = 50)
    private String discountCode;

    @NotNull(message = "% Giảm giá không được để trống")
    @DecimalMin(value = "0.0")
    @DecimalMax(value = "100.0")
    private BigDecimal discountPercent;

    private boolean featured;

    private String status;

    private Integer displayLimit;
}

