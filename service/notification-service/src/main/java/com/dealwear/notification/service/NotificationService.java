package com.dealwear.notification.service;

import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.model.Notification;
import com.dealwear.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationRepository notificationRepository;

    @Transactional
    public void processNotification(NotificationRequest request) {
        log.info("Processing notification request of type: {} for recipient: {}", request.getType(), request.getRecipient());

        Notification notification = Notification.builder()
                .recipient(request.getRecipient())
                .title(request.getSubject())
                .message(request.getMessage())
                .type(Notification.NotificationType.valueOf(request.getType().name()))
                .build();

        notificationRepository.save(notification);

        switch (request.getType()) {
            case PUSH:
            case SYSTEM:
                sendPushNotification(request.getRecipient(), request.getSubject(), request.getMessage(), request.getType().name());
                break;
            case EMAIL:
                sendEmail(request.getRecipient(), request.getSubject(), request.getMessage());
                break;
            case SMS:
                sendSms(request.getRecipient(), request.getMessage());
                break;
            default:
                log.warn("Unknown notification type: {}", request.getType());
        }
    }

    /**
     * Task 2.2: 1 query thay vì 2, có pagination thay vì load toàn bộ.
     * Dùng Composite B+Tree index idx_notifications_recipient_created.
     *
     * @param userId  user ID
     * @param page    trang (bắt đầu từ 0)
     * @param size    số item mỗi trang (mặc định 20)
     */
    public Page<Notification> getNotifications(String userId, int page, int size) {
        return notificationRepository.findUserNotifications(
                userId, PageRequest.of(page, size)
        );
    }

    /**
     * Lấy số notifications chưa đọc — dùng Partial Index, cực nhanh.
     */
    public long countUnread(String userId) {
        return notificationRepository.countUnreadByRecipient(userId);
    }

    @Transactional
    public void markAsRead(Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    private void sendPushNotification(String recipient, String title, String body, String type) {
        log.info(">>> PUSHING REAL-TIME NOTIFICATION to [{}]: Title: {}", recipient, title);

        Map<String, Object> payload = Map.of(
            "title", title,
            "message", body,
            "time", "Vừa xong",
            "type", type
        );

        if ("ALL_USERS".equals(recipient)) {
            messagingTemplate.convertAndSend("/topic/announcements", payload);
        } else {
            messagingTemplate.convertAndSendToUser(recipient, "/queue/notifications", payload);
        }

        log.info(">>> Status: PUSHED TO WEBSOCKET SUCCESSFULLY");
    }

    private void sendEmail(String recipient, String subject, String message) {
        log.info(">>> MOCK SENDING EMAIL to: [{}]", recipient);
    }

    private void sendSms(String phoneNumber, String message) {
        log.info(">>> MOCK SENDING SMS to: [{}]", phoneNumber);
    }
}
