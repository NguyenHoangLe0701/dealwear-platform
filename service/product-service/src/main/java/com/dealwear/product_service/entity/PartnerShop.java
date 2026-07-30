package com.dealwear.product_service.entity;

import com.dealwear.common_lib.entity.generator.TsidGenerated;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "partner_shops")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PartnerShop {

    @Id
    @TsidGenerated
    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String logo;
    private String coverImage;

    @Column(nullable = false)
    private String category;

    private String contactPhone;
    private String contactZalo;
    private String contactMessenger;
    private String website;
    private String address;

    @Column(nullable = false)
    private BigDecimal commissionRate;

    private String discountCode;

    @Column(nullable = false)
    private BigDecimal discountPercent;

    @Column(nullable = false)
    private boolean featured;

    @Column(nullable = false)
    private String status;

    @Column(name = "display_limit", nullable = false)
    @Builder.Default
    private Integer displayLimit = 8;


    @OneToMany(mappedBy = "shop", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<ShopProduct> products = new ArrayList<>();

    @Version
    private Long version;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
        updatedAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
    }

    // Helper: add product with bidirectional sync
    public void addProduct(ShopProduct product) {
        products.add(product);
        product.setShop(this);
    }

    public void removeProduct(ShopProduct product) {
        products.remove(product);
        product.setShop(null);
    }
}
