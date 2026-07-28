package com.dealwear.product_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContactLeadRequest {

    @NotNull(message = "Product ID không được để trống")
    private Long productId;

    @NotBlank(message = "Tên sản phẩm không được để trống")
    private String productName;

    private String shopName;

    private BigDecimal dealwearPrice;

    private String discountCode;

    private String customerName;

    private String customerEmail;

    private String accountStatus; // VERIFIED_MEMBER, GUEST

    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^(03|05|07|08|09)\\d{8}$", message = "Số điện thoại không hợp lệ (Phải là SĐT di động Việt Nam 10 số)")
    private String customerPhone;

    private String channel; // ZALO, MESSENGER, TELEGRAM
}
