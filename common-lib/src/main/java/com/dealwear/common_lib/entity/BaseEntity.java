package com.dealwear.common_lib.entity;

import com.dealwear.common_lib.entity.generator.TsidGenerated;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * Abstract base entity for all DealWear microservices.
 *
 * <h3>ID Strategy — TSID (Time-Sorted Unique Identifier)</h3>
 * <ul>
 *   <li>Type: {@code Long} → DB column {@code BIGINT}</li>
 *   <li>Globally unique across all services without DB sequences</li>
 *   <li>Time-ordered → excellent B-tree index performance</li>
 *   <li>Serialized as {@code String} in JSON to prevent JavaScript precision loss</li>
 * </ul>
 *
 * <h3>Audit Fields</h3>
 * <ul>
 *   <li>{@code createdAt} — auto-set on INSERT (immutable after)</li>
 *   <li>{@code updatedAt} — auto-set on INSERT and UPDATE</li>
 * </ul>
 *
 * <h3>Usage</h3>
 * <pre>{@code
 * @Entity
 * @Table(name = "users")
 * public class User extends BaseEntity {
 *     private String email;
 *     private String fullName;
 * }
 * }</pre>
 *
 * <p><b>Important:</b> Each service must enable JPA auditing:</p>
 * <pre>{@code
 * @Configuration
 * @EnableJpaAuditing
 * public class JpaConfig {}
 * }</pre>
 */
import java.io.Serializable;

@Getter
@Setter
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public abstract class BaseEntity implements Serializable {

    /**
     * TSID-generated primary key.
     * Stored as BIGINT in DB, serialized as String in JSON responses
     * to prevent JavaScript Number precision loss (max safe: 2^53).
     */
    @Id
    @TsidGenerated
    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @jakarta.persistence.Version
    private Long version;
}
