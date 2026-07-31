package com.dealwear.notification.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.notification.model.Notification;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * GET /api/v1/notifications/{userId}?page=0&size=20
     * Trả về Page (có totalElements, totalPages) thay vì List.
     */
    @GetMapping("/{userId}")
    public ApiResponse<Page<Notification>> getNotifications(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String authUserId,
            @RequestHeader(value = "X-User-Role", required = false) String authUserRole,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        if (!userId.equals(authUserId) && !"ADMIN".equals(authUserRole) && !"ROLE_ADMIN".equals(authUserRole)) {
            return ApiResponse.error(403, "Access Denied");
        }
        return ApiResponse.success(notificationService.getNotifications(userId, page, size));
    }

    @GetMapping("/{userId}/unread-count")
    public ApiResponse<Long> getUnreadCount(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String authUserId,
            @RequestHeader(value = "X-User-Role", required = false) String authUserRole) {
            
        if (!userId.equals(authUserId) && !"ADMIN".equals(authUserRole) && !"ROLE_ADMIN".equals(authUserRole)) {
            return ApiResponse.error(403, "Access Denied");
        }
        return ApiResponse.success(notificationService.countUnread(userId));
    }

    @PostMapping("/read/{id}")
    public ApiResponse<Void> markAsRead(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) String authUserId,
            @RequestHeader(value = "X-User-Role", required = false) String authUserRole) {
        notificationService.markAsRead(id, authUserId, authUserRole);
        return ApiResponse.success(null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteNotification(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) String authUserId,
            @RequestHeader(value = "X-User-Role", required = false) String authUserRole) {
        notificationService.deleteNotification(id, authUserId, authUserRole);
        return ApiResponse.success(null);
    }

    @DeleteMapping("/bulk")
    public ApiResponse<Void> bulkDelete(
            @RequestBody java.util.List<Long> ids,
            @RequestHeader(value = "X-User-Id", required = false) String authUserId,
            @RequestHeader(value = "X-User-Role", required = false) String authUserRole) {
        notificationService.bulkDelete(ids, authUserId, authUserRole);
        return ApiResponse.success(null);
    }
}
