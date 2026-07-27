package com.dealwear.notification.handler;

import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.entity.FailedEmail;
import com.dealwear.notification.repository.FailedEmailRepository;
import com.dealwear.notification.util.MaskingUtils;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Component
@Slf4j
@RequiredArgsConstructor
public class EmailHandler implements NotificationHandler {

    @Value("${spring.mail.username:}")
    private String senderEmail;

    private static final String DEFAULT_TEMPLATE = "notification-email";
    
    // [SECURITY] Whitelist template names to prevent Server-Side Template Injection (SSTI)
    private static final java.util.Set<String> ALLOWED_TEMPLATES = java.util.Set.of(
        DEFAULT_TEMPLATE, "verification-email",
        "promotion-email", "maintenance-otp-email", "complaint-reply-email"
    );

    // [SECURITY] Sanitize email headers to prevent Email Header Injection (newline chars)
    private static String sanitizeHeader(String value) {
        if (value == null) return "";
        return value.replaceAll("[\r\n\t]", " ").trim();
    }

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final FailedEmailRepository failedEmailRepository;
    private final ObjectMapper objectMapper;
    private final org.springframework.data.redis.core.RedisTemplate<String, Object> redisTemplate;

    @Override
    public void handle(NotificationRequest request) {
        log.info(">>> SENDING HTML EMAIL to: [{}]", MaskingUtils.maskEmail(request.getRecipient()));
        if (request.getMetadata() != null && request.getMetadata().containsKey("otp")) {
            log.info("OTP email triggered for [{}] - value hidden for security", MaskingUtils.maskEmail(request.getRecipient()));
        }
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            // Prepare Thymeleaf Context
            Context context = new Context();
            context.setVariable("subject", request.getSubject());
            context.setVariable("message", request.getMessage());
            
            // Add all extra metadata to context
            if (request.getMetadata() != null) {
                request.getMetadata().forEach(context::setVariable);
            }

            // Decide which template to use — ONLY from whitelist (SSTI prevention)
            String rawTemplate = (request.getMetadata() != null && request.getMetadata().containsKey("template"))
                    ? (String) request.getMetadata().get("template")
                    : DEFAULT_TEMPLATE;
            String templateName = ALLOWED_TEMPLATES.contains(rawTemplate) ? rawTemplate : DEFAULT_TEMPLATE;
            if (!templateName.equals(rawTemplate)) {
                log.warn("[SECURITY] Blocked disallowed template '{}', falling back to default.", rawTemplate);
            }

            // Render HTML
            String htmlContent = templateEngine.process(templateName, context);

            helper.setFrom(senderEmail);
            helper.setTo(sanitizeHeader(request.getRecipient()));
            helper.setSubject(sanitizeHeader(request.getSubject()));
            helper.setText(htmlContent, true); // true = isHtml

            mailSender.send(mimeMessage);
            log.info(">>> HTML Email ({}) sent successfully to {}", templateName, MaskingUtils.maskEmail(request.getRecipient()));
        } catch (Exception e) {
            log.error(">>> Email delivery failed to {}: {}. Saving to retry queue.", MaskingUtils.maskEmail(request.getRecipient()), e.getMessage());
            saveToFailedQueue(request, e.getMessage());
            throw new IllegalStateException("Could not send email to " + MaskingUtils.maskEmail(request.getRecipient()) + ", queued for retry.", e);
        }
    }

    private void saveToFailedQueue(NotificationRequest request, String errorMessage) {
        try {
            String metadataJson = null;
            if (request.getMetadata() != null) {
                metadataJson = objectMapper.writeValueAsString(request.getMetadata());
            }

            FailedEmail failedEmail = FailedEmail.builder()
                    .recipient(request.getRecipient())
                    .subject(request.getSubject())
                    .message(request.getMessage())
                    .metadataJson(metadataJson)
                    .retryCount(0)
                    .lastError(errorMessage)
                    .build();

            failedEmailRepository.save(failedEmail);
            log.info("💾 Saved failed email to [failed_emails] for recipient: {}", MaskingUtils.maskEmail(request.getRecipient()));
            
            // Push to Redis Pub/Sub retry topic
            redisTemplate.convertAndSend("email-retry-events", request);
            log.info("📤 Pushed failed email to Redis Pub/Sub topic [email-retry-events] for retry");
            
        } catch (Exception ex) {
            log.error("❌ Critical: Failed to save email to failed queue database: {}", ex.getMessage(), ex);
        }
    }

    @Override
    public boolean supports(NotificationRequest.Type type) {
        return type == NotificationRequest.Type.EMAIL;
    }
}
