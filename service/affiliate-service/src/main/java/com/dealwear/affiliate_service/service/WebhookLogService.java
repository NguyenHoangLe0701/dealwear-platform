package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.entity.ShopeeWebhookLog;
import com.dealwear.affiliate_service.repository.ShopeeWebhookLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebhookLogService {

    private final ShopeeWebhookLogRepository repository;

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
