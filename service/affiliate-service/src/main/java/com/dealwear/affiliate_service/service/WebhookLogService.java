package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.entity.ShopeeWebhookLog;
import com.dealwear.affiliate_service.repository.ShopeeWebhookLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebhookLogService {

    private final ShopeeWebhookLogRepository repository;

    @Value("${affiliate.shopee.webhook-secret}")
    private String webhookSecret;

    /**
     * Xác thực chữ ký từ Shopee gửi về.
     * @param payload Nội dung JSON của webhook
     * @param signature Chữ ký nhận từ Header
     * @return true nếu hợp lệ
     */
    public boolean verifySignature(String payload, String signature) {
        if (signature == null || signature.isEmpty()) return false;
        
        // Bỏ qua check signature khi ở môi trường Local/Dev với chuỗi test "valid_hmac" (chỉ dùng cho Postman)
        if ("valid_hmac".equals(signature) && "ShopeeDefaultSecretForDev!".equals(webhookSecret)) {
            log.info(">>> [DEV MODE] Bỏ qua xác thực chữ ký (Test Postman)");
            return true;
        }

        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
            javax.crypto.spec.SecretKeySpec secretKeySpec = new javax.crypto.spec.SecretKeySpec(
                    webhookSecret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(payload.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            String expectedSignature = java.util.Base64.getEncoder().encodeToString(hash);
            return expectedSignature.equals(signature);
        } catch (Exception e) {
            log.error("Lỗi xác thực chữ ký Webhook: {}", e.getMessage());
            return false;
        }
    }

    public Page<ShopeeWebhookLog> getLogs(Pageable pageable) {
        return repository.findAll(pageable);
    }

    @Transactional
    public ShopeeWebhookLog logWebhook(String orderSn, String eventType, String payload) {
        ShopeeWebhookLog logEntry = ShopeeWebhookLog.builder()
                .orderSn(orderSn)
                .eventType(eventType)
                .rawPayload(payload)
                .processStatus("PENDING")
                .build();
        return repository.save(logEntry);
    }

    @Transactional
    public ShopeeWebhookLog updateStatus(Long id, String status, String errorMessage) {
        ShopeeWebhookLog logEntry = repository.findById(id).orElseThrow();
        logEntry.setProcessStatus(status);
        logEntry.setErrorMessage(errorMessage);
        return repository.save(logEntry);
    }

    @Transactional
    public void manualSync(String orderSn) {
        log.info("Bắt đầu đồng bộ thủ công cho đơn hàng: {}", orderSn);
        // Ở đây trong tương lai sẽ gọi FeignClient tới shopee-service hoặc viết logic gọi thẳng API Shopee
        // Tạm thời chỉ tạo log giả lập
        ShopeeWebhookLog logEntry = repository.findByOrderSn(orderSn)
                .orElse(ShopeeWebhookLog.builder()
                        .orderSn(orderSn)
                        .eventType("MANUAL_SYNC")
                        .rawPayload("{}")
                        .build());
        
        logEntry.setProcessStatus("SUCCESS");
        logEntry.setErrorMessage(null);
        repository.save(logEntry);
    }
}
