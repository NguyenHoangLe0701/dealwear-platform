package com.dealwear.notification.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.notification.model.Notification;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/{userId}")
    public ApiResponse<List<Notification>> getNotifications(@PathVariable String userId) {
        return ApiResponse.success(notificationService.getNotifications(userId));
    }

    @PostMapping("/read/{id}")
    public ApiResponse<Void> markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ApiResponse.success(null);
    }
}
