package com.dealwear.product_service.controller;

import com.dealwear.product_service.service.CouponExtractionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controller Khai Thác Dữ Liệu Văn Bản Deal (Text Mining Controller).
 * <p>
 * Cung cấp API nhận văn bản thô (VD từ bài viết Instagram/Facebook) và tự động bóc tách mã voucher.
 * </p>
 */
@RestController
@RequestMapping("/v1/products/mining")
public class CouponMiningController {

    @Autowired
    private CouponExtractionService couponExtractionService;

    @PostMapping("/extract-coupon")
    public ResponseEntity<Map<String, Object>> extractCouponFromText(@RequestBody Map<String, String> payload) {
        String rawText = payload.getOrDefault("rawText", "Giảm 50% cho đơn từ 250k với mã DEALHOT50");
        String shopId = payload.get("shopId");
        String affiliateUrl = payload.get("affiliateUrl");

        Map<String, Object> result = couponExtractionService.extractAndSaveCoupon(rawText, shopId, affiliateUrl);
        return ResponseEntity.ok(result);
    }
}
