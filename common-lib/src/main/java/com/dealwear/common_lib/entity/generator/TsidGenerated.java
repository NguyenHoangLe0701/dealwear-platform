package com.dealwear.common_lib.entity.generator;

import org.hibernate.annotations.IdGeneratorType;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Marks an entity's {@code @Id} field to be auto-generated using TSID
 * (Time-Sorted Unique Identifier).
 *
 * <p>TSID produces a 64-bit {@code Long} that is globally unique, time-ordered,
 * and safe for distributed systems — no DB sequence or coordination needed.</p>
 *
 * <p>Usage: simply annotate the ID field in combination with {@code @Id}.</p>
 *
 * <pre>{@code
 * @Id
 * @TsidGenerated
 * private Long id;
 * }</pre>
 */
@IdGeneratorType(TsidIdentifierGenerator.class)
@Target({ElementType.FIELD, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
public @interface TsidGenerated {
}
