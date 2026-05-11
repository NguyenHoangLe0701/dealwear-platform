package com.dealwear.common_lib.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.util.Map;

@Data
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class NotificationEvent extends BaseEvent {
    private String recipient;
    private String type; // EMAIL, SMS, PUSH, SYSTEM
    private String subject;
    private String message;
    private Map<String, Object> metadata;
}
