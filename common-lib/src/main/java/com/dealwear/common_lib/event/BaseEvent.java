package com.dealwear.common_lib.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

import io.hypersistence.tsid.TSID;
import java.time.LocalDateTime;

@Data
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public abstract class BaseEvent {
    @Builder.Default
    private String eventId = TSID.fast().toString();
    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now(java.time.ZoneId.systemDefault());
    private String source;
}
