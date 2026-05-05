package com.dealwear.notification.handler;

import com.dealwear.notification.dto.NotificationRequest;

public interface NotificationHandler {
    void handle(NotificationRequest request);
    boolean supports(NotificationRequest.Type type);
}
