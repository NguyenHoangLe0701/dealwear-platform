package com.dealwear.notification.service;

import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.handler.NotificationHandler;
import com.dealwear.notification.model.Notification;
import com.dealwear.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import com.dealwear.notification.util.MaskingUtils;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationService {
    
    private static final String ACTION_URL_KEY = "actionUrl";
    private static final String ADMIN_ROLE = "ADMIN";
    private static final String ROLE_ADMIN_STR = "ROLE_ADMIN";
    private static final String ALL_USERS_STR = "ALL_USERS";

    private final NotificationRepository notificationRepository;
    private final List<NotificationHandler> handlers;

    @Transactional
    public void processNotification(NotificationRequest request) {
        log.info("Processing notification request of type: {} for recipient: {}", 
                request.getType(), MaskingUtils.maskRecipient(request.getRecipient()));

        // 1. Idempotency Check
        if (request.getEventId() != null && notificationRepository.existsByEventId(request.getEventId())) {
            log.warn(">>> Skipping duplicate notification event: {}", request.getEventId());
            return;
        }

        // Extract actionUrl if present
        String actionUrl = null;
        if (request.getMetadata() != null) {
            if (request.getMetadata().containsKey(ACTION_URL_KEY)) {
                actionUrl = (String) request.getMetadata().get(ACTION_URL_KEY);
            } else if (request.getMetadata().containsKey("campaignUrl")) {
                actionUrl = (String) request.getMetadata().get("campaignUrl");
            }
        }

        // 2. Persist notification to DB (Audit Log)
        Notification notification = Notification.builder()
                .eventId(request.getEventId())
                .recipient(request.getRecipient())
                .title(request.getSubject())
                .message(request.getMessage())
                .type(Notification.NotificationType.valueOf(request.getType().name()))
                .actionUrl(actionUrl)
                .isRead(false)
                .build();

        notificationRepository.save(notification);
        request.setId(notification.getId());

        // 3. Delegate to all appropriate matching handlers
        List<NotificationHandler> matchingHandlers = handlers.stream()
                .filter(h -> h.supports(request.getType()))
                .toList();

        if (matchingHandlers.isEmpty()) {
            log.warn("No handler found for notification type: {}", request.getType());
        } else {
            matchingHandlers.forEach(h -> h.handle(request));
        }

    }

    public Page<Notification> getNotifications(String userId, int page, int size) {
        return notificationRepository.findUserNotifications(
                userId, PageRequest.of(page, size)
        );
    }

    public long countUnread(String userId) {
        return notificationRepository.countUnreadByRecipient(userId);
    }

    @Transactional
    public void markAsRead(Long id, String authUserId, String authUserRole) {
        notificationRepository.findById(id).ifPresent(n -> {
            if (!ALL_USERS_STR.equals(n.getRecipient()) && !n.getRecipient().equals(authUserId) && !ADMIN_ROLE.equals(authUserRole) && !ROLE_ADMIN_STR.equals(authUserRole)) {
                throw new SecurityException("Access Denied");
            }
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void deleteNotification(Long id, String authUserId, String authUserRole) {
        notificationRepository.findById(id).ifPresent(n -> {
            if (!ALL_USERS_STR.equals(n.getRecipient()) && !n.getRecipient().equals(authUserId) && !ADMIN_ROLE.equals(authUserRole) && !ROLE_ADMIN_STR.equals(authUserRole)) {
                throw new SecurityException("Access Denied");
            }
            notificationRepository.deleteById(id);
        });
    }

    @Transactional
    public void bulkDelete(java.util.List<Long> ids, String authUserId, String authUserRole) {
        if (ADMIN_ROLE.equals(authUserRole) || ROLE_ADMIN_STR.equals(authUserRole)) {
            notificationRepository.deleteAllById(ids);
        } else {
            List<Notification> toDelete = notificationRepository.findAllById(ids).stream()
                .filter(n -> ALL_USERS_STR.equals(n.getRecipient()) || n.getRecipient().equals(authUserId))
                .toList();
            notificationRepository.deleteAll(toDelete);
        }
    }
}
