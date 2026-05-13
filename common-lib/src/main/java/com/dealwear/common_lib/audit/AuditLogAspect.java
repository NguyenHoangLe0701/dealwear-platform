package com.dealwear.common_lib.audit;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.Arrays;

/**
 * Aspect để tự động ghi log khi có các thao tác Admin nhạy cảm.
 */
@Aspect
@Component
@Slf4j
public class AuditLogAspect {

    @Around("@annotation(auditLog)")
    public Object logAudit(ProceedingJoinPoint joinPoint, AuditLog auditLog) throws Throwable {
        long startTime = System.currentTimeMillis();
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String actor = (auth != null) ? auth.getName() : "ANONYMOUS";
        
        HttpServletRequest request = ((ServletRequestAttributes) RequestContextHolder.currentRequestAttributes()).getRequest();
        String ipAddress = request.getRemoteAddr();
        String method = joinPoint.getSignature().getName();
        Object[] args = joinPoint.getArgs();

        Object result;
        try {
            result = joinPoint.proceed();
            logSuccess(actor, auditLog.action(), auditLog.description(), ipAddress, method, args, System.currentTimeMillis() - startTime);
        } catch (Throwable e) {
            logFailure(actor, auditLog.action(), auditLog.description(), ipAddress, method, args, e.getMessage());
            throw e;
        }

        return result;
    }

    private void logSuccess(String actor, String action, String description, String ip, String method, Object[] args, long duration) {
        // Log định dạng cấu trúc để dễ dàng đẩy vào Elasticsearch/Loki
        log.info(">>> [AUDIT-SUCCESS] Actor: {}, Action: {}, Desc: {}, IP: {}, Method: {}, Duration: {}ms, Args: {}",
                actor, action, description, ip, method, duration, Arrays.toString(args));
    }

    private void logFailure(String actor, String action, String description, String ip, String method, Object[] args, String error) {
        log.error(">>> [AUDIT-FAILURE] Actor: {}, Action: {}, Desc: {}, IP: {}, Method: {}, Error: {}, Args: {}",
                actor, action, description, ip, method, error, Arrays.toString(args));
    }
}
