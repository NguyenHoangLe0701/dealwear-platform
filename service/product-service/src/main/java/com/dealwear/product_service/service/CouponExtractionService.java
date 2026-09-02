package com.dealwear.product_service.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Service Khai Thác Dữ Liệu Văn Bản (Text Mining Engine).
 * <p>
 * Áp dụng biểu thức chính quy (Regex Pattern Mining) & quy tắc NLP để tự động bóc tách
 * các thực thể: Mã Voucher, % Giảm giá, Số tiền giảm, Đơn hàng tối thiểu từ đoạn văn bản thô.
 * </p>
 */
@Service
@SuppressWarnings({"java:S5852", "java:S5860"})
public class CouponExtractionService {

    private static final Logger log = LoggerFactory.getLogger(CouponExtractionService.class);
    private static final java.util.Random RANDOM = new java.util.Random();

    // Regex Patterns khai thác thuộc tính deal (Tối ưu hóa tránh Backtracking & Hỗ trợ chuẩn Unicode)
    private static final Pattern CODE_PATTERN = Pattern.compile(
            "(?:mã|code|voucher|nhập):?\\s*+([A-Z0-9_-]{3,15})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CHARACTER_CLASS
    );
    private static final Pattern DISCOUNT_PATTERN = Pattern.compile(
            "(?:giảm|-)\\s*+(\\d+%|\\d+\\s*+k|\\d+\\.\\d+\\s*+đ)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CHARACTER_CLASS
    );
    private static final Pattern MIN_ORDER_PATTERN = Pattern.compile(
            "(?:đơn|từ)\\s*+(\\d+\\s*+k|\\d+\\s*+tr|\\d+)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CHARACTER_CLASS
    );

    private final JdbcTemplate jdbcTemplate;

    public CouponExtractionService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Khai thác dữ liệu từ đoạn văn bản thô và lưu tự động vào DB
     */
    public Map<String, Object> extractAndSaveCoupon(String rawText, String shopId, String affiliateUrl) {
        log.info("[DATA MINING] Bắt đầu khai thác văn bản deal thô...");

        String extractedCode = extractPattern(CODE_PATTERN, rawText, "DEALWEAR" + (RANDOM.nextInt(900) + 100));
        String extractedDiscount = extractPattern(DISCOUNT_PATTERN, rawText, "Giảm 10%");
        BigDecimal minOrderValue = parseMinOrderValue(rawText);

        Map<String, Object> minedData = new LinkedHashMap<>();
        minedData.put("rawText", rawText);
        minedData.put("extractedCode", extractedCode.toUpperCase());
        minedData.put("extractedDiscountText", extractedDiscount);
        minedData.put("extractedMinOrderValue", minOrderValue);

        // Lưu dữ liệu khai thác được vào bảng vouchers (product_schema)
        try {
            String voucherId = UUID.randomUUID().toString();
            jdbcTemplate.update(
                    "INSERT INTO product_schema.vouchers (id, shop_id, code, discount_text, min_order_value, affiliate_url, status) " +
                            "VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')",
                    voucherId, shopId, extractedCode.toUpperCase(), extractedDiscount, minOrderValue,
                    (affiliateUrl != null ? affiliateUrl : "https://shopee.vn")
            );
            minedData.put("voucherId", voucherId);
            minedData.put("status", "MINED_AND_SAVED");
            log.info("[DATA MINING] Khai thác thành công! Voucher ID: {}, Code: {}", voucherId, extractedCode);
        } catch (Exception e) {
            log.error("[DATA MINING] Lỗi khi lưu voucher khai thác vào DB: {}", e.getMessage());
            minedData.put("status", "MINED_BUT_SAVE_FAILED");
        }

        return minedData;
    }

    private String extractPattern(Pattern pattern, String text, String defaultValue) {
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        return defaultValue;
    }

    private BigDecimal parseMinOrderValue(String text) {
        Matcher matcher = MIN_ORDER_PATTERN.matcher(text);
        if (matcher.find()) {
            String valStr = matcher.group(1).toLowerCase().replace("k", "000").replace("tr", "000000").trim();
            try {
                return new BigDecimal(valStr);
            } catch (Exception e) {
                return new BigDecimal("100000");
            }
        }
        return BigDecimal.ZERO;
    }
}
