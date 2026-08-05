package com.dealwear.product_service.controller;

import com.dealwear.product_service.service.CouponExtractionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controller Khai Thác Dữ Liệu Văn Bản Deal (Text Mining Controller).
 * <p>
 * Cung cấp API nhận văn bản thô (VD từ bài viết Instagram/Facebook) và tự động bóc tách mã voucher.
 * Yêu cầu X-User-Role = ADMIN để ngăn lạm dụng Gemini API.
 * </p>
 */
@RestController
@RequestMapping("/v1/products/mining")
@RequiredArgsConstructor
public class CouponMiningController {

    private final CouponExtractionService couponExtractionService;

    @PostMapping("/extract-coupon")
    public ResponseEntity<Map<String, Object>> extractCouponFromText(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @RequestBody Map<String, String> payload) {

        // Only allow Admin to use this endpoint
        boolean isAdmin = "ROLE_ADMIN".equals(userRole) || "ADMIN".equals(userRole);
        if (!isAdmin) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Chỉ Admin mới có thể sử dụng tính năng này"));
        }

        String rawText = payload.getOrDefault("rawText", "Giảm 50% cho đơn từ 250k với mã DEALHOT50");
        String shopId = payload.get("shopId");
        String affiliateUrl = payload.get("affiliateUrl");

        Map<String, Object> result = couponExtractionService.extractAndSaveCoupon(rawText, shopId, affiliateUrl);
        return ResponseEntity.ok(result);
    }
}
