package com.dealwear.affiliate_service.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class CampaignResponse {
    private Long id;
    private String name;
    private String platform;
    private String status;
    private BigDecimal budget;
    private BigDecimal spent;
    private Integer targetConversions;
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    @com.fasterxml.jackson.databind.annotation.JsonSerialize(contentUsing = com.fasterxml.jackson.databind.ser.std.ToStringSerializer.class)
    private List<Long> linkedProducts;

    // Aggregated stats from logs and orders
    private Long clicks;
    private Long conversions;
    private BigDecimal revenue;
    private BigDecimal commission;
    private String conversionRate;
}
