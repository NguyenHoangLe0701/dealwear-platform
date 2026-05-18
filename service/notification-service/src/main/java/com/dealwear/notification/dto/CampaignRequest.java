package com.dealwear.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CampaignRequest {

    @NotBlank(message = "Campaign subject cannot be blank")
    private String subject;

    @NotBlank(message = "Campaign message/description cannot be blank")
    private String message;

    private String campaignUrl;

    @NotEmpty(message = "Product list cannot be empty")
    private List<ProductItem> products;

    @NotEmpty(message = "Recipients list cannot be empty")
    private List<Recipient> recipients;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class ProductItem {
        private String name;
        private String description;
        private String imageUrl;
        private String affiliateUrl;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class Recipient {
        private String userId;
        private String email;
    }
}
