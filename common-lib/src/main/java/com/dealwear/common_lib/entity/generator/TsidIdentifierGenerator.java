package com.dealwear.common_lib.entity.generator;

import io.hypersistence.tsid.TSID;
import org.hibernate.engine.spi.SharedSessionContractImplementor;
import org.hibernate.generator.BeforeExecutionGenerator;
import org.hibernate.generator.EventType;

import java.util.EnumSet;

/**
 * Hibernate 6 ID generator that produces TSID (Time-Sorted Unique Identifier).
 *
 * <p>Generated values are 64-bit {@code Long}, stored as {@code BIGINT} in the DB.
 * They are time-ordered, globally unique, and perform better than UUID for indexing.</p>
 *
 * <p>Thread-safe: {@link TSID#fast()} uses a thread-local random source internally.</p>
 *
 * @see TsidGenerated
 */
public class TsidIdentifierGenerator implements BeforeExecutionGenerator {

    @Override
    public Object generate(
            SharedSessionContractImplementor session,
            Object owner,
            Object currentValue,
            EventType eventType) {

        return TSID.fast().toLong();
    }

    @Override
    public EnumSet<EventType> getEventTypes() {
        return EnumSet.of(EventType.INSERT);
    }
}
