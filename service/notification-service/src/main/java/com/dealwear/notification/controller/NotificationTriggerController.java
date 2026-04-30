package com.dealwear.notification.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NotificationTriggerController {

    private final NotificationService notificationService;

    @PostMapping("/send")
    public ApiResponse<String> sendNotification(@RequestBody NotificationRequest request) {
        notificationService.processNotification(request);
        return ApiResponse.success("Notification sent successfully");
    }
}
