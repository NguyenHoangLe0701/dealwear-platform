package com.dealwear.notification.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.notification.model.Notification;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * GET /api/v1/notifications/{userId}?page=0&size=20
     * Trả về Page (có totalElements, totalPages) thay vì List.
     */
    @GetMapping("/{userId}")
    public ApiResponse<Page<Notification>> getNotifications(
            @PathVariable String userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(notificationService.getNotifications(userId, page, size));
    }

    /**
     * GET /api/v1/notifications/{userId}/unread-count
     * Dùng Partial Index — cực nhanh.
     */
    @GetMapping("/{userId}/unread-count")
    public ApiResponse<Long> getUnreadCount(@PathVariable String userId) {
        return ApiResponse.success(notificationService.countUnread(userId));
    }

    @PostMapping("/read/{id}")
    public ApiResponse<Void> markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ApiResponse.success(null);
    }
}
