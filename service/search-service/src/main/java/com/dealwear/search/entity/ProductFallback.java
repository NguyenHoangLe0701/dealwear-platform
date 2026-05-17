package com.dealwear.search.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductFallback {
    @Id
    private Long id;

    private String name;
    private String description;
    private BigDecimal price;
    private String category;
    private String brand;
    private Integer stock;
    private Double rating;
    private String imageUrl;
}
