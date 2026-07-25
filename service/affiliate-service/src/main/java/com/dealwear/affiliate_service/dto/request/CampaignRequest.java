package com.dealwear.affiliate_service.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class CampaignRequest {

    @NotBlank(message = "Campaign name is required")
    private String name;

    private String platform;
    private String status;
    
    @Min(value = 0, message = "Budget cannot be negative")
    private BigDecimal budget;
    
    @Min(value = 0, message = "Target conversions cannot be negative")
    private Integer targetConversions;
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private List<Long> linkedProducts;
}
