package com.dealwear.common_lib.audit;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Annotation dùng để đánh dấu các method cần ghi Audit Log.
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface AuditLog {
    String action(); // Hành động (vd: CREATE_PRODUCT, DELETE_USER)
    String description() default ""; // Mô tả chi tiết
}
