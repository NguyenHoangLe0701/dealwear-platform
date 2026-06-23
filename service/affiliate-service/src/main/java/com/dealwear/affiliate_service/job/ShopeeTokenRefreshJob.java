package com.dealwear.affiliate_service.job;

import com.dealwear.affiliate_service.entity.SysConfig;
import com.dealwear.affiliate_service.repository.SysConfigRepository;
import com.dealwear.affiliate_service.service.AlertService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.time.ZoneId;

@Component
@RequiredArgsConstructor
@Slf4j
public class ShopeeTokenRefreshJob {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final SysConfigRepository sysConfigRepository;
    private final AlertService alertService;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${affiliate.shopee.app-id:}")
    private String appId;

    @Value("${affiliate.shopee.app-secret:}")
    private String appSecret;

    private static final String SHOPEE_AUTH_URL = "https://partner.shopeemobile.com/api/v2/auth/access_token/get";

    /**
     * Chạy vào 03:00 sáng mỗi ngày.
     * Kiểm tra xem Access Token có sắp hết hạn (dưới 3 ngày) không.
     * Nếu có, tự động dùng Refresh Token để xin cấp lại Token mới.
     */
    @Scheduled(cron = "0 0 3 * * ?")
    public void refreshTokenIfNeeded() {
        log.info(">>> [CRON JOB] Bắt đầu kiểm tra hạn sử dụng Shopee Access Token...");

        Optional<SysConfig> tokenOpt = sysConfigRepository.findById("SHOPEE_ACCESS_TOKEN");
        if (tokenOpt.isEmpty()) {
            log.warn("Không tìm thấy SHOPEE_ACCESS_TOKEN trong hệ thống.");
            return;
        }

        SysConfig accessTokenConfig = tokenOpt.get();
        if (accessTokenConfig.getExpiresAt() != null 
                && accessTokenConfig.getExpiresAt().isAfter(LocalDateTime.now(VN_ZONE).plusDays(3))) {
            log.info("Token vẫn còn hạn sử dụng an toàn. Bỏ qua refresh.");
            return;
        }

        log.info("Token sắp hết hạn hoặc đã hết hạn. Đang tiến hành Refresh Token...");

        Optional<SysConfig> refreshOpt = sysConfigRepository.findById("SHOPEE_REFRESH_TOKEN");
        if (refreshOpt.isEmpty()) {
            log.error("Thiếu SHOPEE_REFRESH_TOKEN! Không thể gia hạn. Gửi cảnh báo Admin ngay.");
            alertService.sendAlert("CẢNH BÁO ĐỎ: Hệ thống bị mất SHOPEE_REFRESH_TOKEN. Vui lòng cấp quyền lại cho App Shopee gấp để tránh gián đoạn hệ thống Affiliate!");
            return;
        }

        String refreshToken = refreshOpt.get().getConfigValue();

        try {
            // Đây là payload cơ bản. Shopee Open API yêu cầu sign HMAC-SHA256 phức tạp hơn,
            // nên trên thực tế đoạn này sẽ cần hàm generateSignature(appId, appSecret).
            // Ở đây mình viết cấu trúc luồng chuẩn để gửi request.
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> body = new HashMap<>();
            body.put("app_id", appId);
            body.put("refresh_token", refreshToken);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(SHOPEE_AUTH_URL, request, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                // @SuppressWarnings("unchecked") - Suppress cast warning
                Object dataObj = response.getBody().get("data");
                if (dataObj instanceof Map) {
                    Map<?, ?> data = (Map<?, ?>) dataObj;
                    String newAccessToken = (String) data.get("access_token");
                    String newRefreshToken = (String) data.get("refresh_token");
                    Integer expireInSeconds = (Integer) data.get("expire_in");

                    accessTokenConfig.setConfigValue(newAccessToken);
                    accessTokenConfig.setExpiresAt(LocalDateTime.now(VN_ZONE).plusSeconds(expireInSeconds));
                    sysConfigRepository.save(accessTokenConfig);

                    SysConfig refreshTokenConfig = refreshOpt.get();
                    refreshTokenConfig.setConfigValue(newRefreshToken);
                    // Refresh token thường sống lâu hơn (ví dụ 30 ngày)
                    refreshTokenConfig.setExpiresAt(LocalDateTime.now(VN_ZONE).plusDays(30));
                    sysConfigRepository.save(refreshTokenConfig);

                    log.info(">>> [CRON JOB] Đã gia hạn Shopee Token thành công!");
                    alertService.sendAlert("THÔNG BÁO: Đã tự động gia hạn Access Token Shopee thành công.");
                    return;
                }
            }

            log.error("Gia hạn Token thất bại. Phản hồi từ Shopee: {}", response.getBody());
            alertService.sendAlert("CẢNH BÁO: Tự động gia hạn Token Shopee thất bại. Server Shopee từ chối. Vui lòng kiểm tra lại cấu hình!");

        } catch (Exception e) {
            log.error("Lỗi khi gọi API Refresh Token", e);
            alertService.sendAlert("CẢNH BÁO LỖI: Exception khi gia hạn Token Shopee: " + e.getMessage());
        }
    }
}
