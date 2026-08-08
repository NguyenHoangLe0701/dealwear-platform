package com.dealwear.notification.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.notification.dto.CampaignRequest;
import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.HashMap;
import java.util.Set;
import io.hypersistence.tsid.TSID;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/v1/admin/notifications")
@RequiredArgsConstructor
@Slf4j
public class NotificationTriggerController {

    private final NotificationService notificationService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/send")
    public ApiResponse<String> sendNotification(@RequestBody NotificationRequest request) {
        java.util.concurrent.CompletableFuture.runAsync(() -> {
            try {
                notificationService.processNotification(request);
            } catch (Exception e) {
                // Log and ignore to prevent API crash. EmailHandler already saves it to the retry queue.
                log.error("Async notification failed: {}", e.getMessage());
            }
        });
        return ApiResponse.success("Notification sent successfully");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/campaign")
    public ApiResponse<String> sendCampaign(@RequestBody CampaignRequest request) {
        String eventIdPrefix = "CAMPAIGN-" + TSID.fast().toString().substring(0, 8);

        // 1. Create a single SYSTEM notification for ALL_USERS to show in Dashboard
        NotificationRequest systemReq = NotificationRequest.builder()
                .eventId(eventIdPrefix + "-SYSTEM")
                .recipient("ALL_USERS")
                .type(NotificationRequest.Type.SYSTEM)
                .subject(request.getSubject())
                .message(request.getMessage())
                .metadata(Map.of("campaignUrl", request.getCampaignUrl() != null ? request.getCampaignUrl() : ""))
                .build();
        notificationService.processNotification(systemReq);

        // 2. Loop and send EMAIL to all recipients asynchronously with batch progress tracking
        java.util.concurrent.CompletableFuture.runAsync(() -> {
            java.util.List<CampaignRequest.Recipient> recipients = request.getRecipients();
            if (recipients == null || recipients.isEmpty()) return;

            log.info(">>> [PROD BATCH] START CAMPAIGN DISPATCH: Total recipients = {}", recipients.size());
            int processedCount = 0;
            int successCount = 0;

            for (CampaignRequest.Recipient recipient : recipients) {
                if (recipient.getEmail() == null || recipient.getEmail().isBlank()) continue;
                
                Map<String, Object> metadata = new HashMap<>();
                metadata.put("template", "promotion-email");
                metadata.put("campaignTitle", request.getSubject());
                metadata.put("campaignDescription", request.getMessage());
                metadata.put("campaignUrl", request.getCampaignUrl() != null ? request.getCampaignUrl() : "#");
                metadata.put("products", request.getProducts() != null ? request.getProducts() : java.util.List.of());

                NotificationRequest emailReq = NotificationRequest.builder()
                        .eventId(eventIdPrefix + "-EMAIL-" + recipient.getUserId())
                        .recipient(recipient.getEmail())
                        .type(NotificationRequest.Type.EMAIL)
                        .subject(request.getSubject())
                        .message(request.getMessage())
                        .metadata(metadata)
                        .build();
                
                try {
                    notificationService.processNotification(emailReq);
                    successCount++;
                } catch (Exception e) {
                    log.warn("Campaign email dispatch error for recipient {}: {}", recipient.getEmail(), e.getMessage());
                }

                processedCount++;
                if (processedCount % 50 == 0 || processedCount == recipients.size()) {
                    log.info(">>> [PROD BATCH] Progress: {}/{} emails dispatched (Success: {})", processedCount, recipients.size(), successCount);
                }
            }
            log.info(">>> [PROD BATCH] COMPLETED CAMPAIGN DISPATCH: Total Success = {}/{}", successCount, recipients.size());
        });

        return ApiResponse.success("Campaign sent successfully");
    }
}
