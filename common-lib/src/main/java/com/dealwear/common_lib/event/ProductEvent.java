package com.dealwear.common_lib.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProductEvent {
    private String eventId;
    private String eventType; // CREATE, UPDATE, DELETE
    private Long timestamp;

    private String id;
    private String name;
    private String description;
    private BigDecimal price;
    private String category;
    private String brand;
    private List<String> tags;
    private Integer stock;
    private Double rating;
    private String imageUrl;
}
