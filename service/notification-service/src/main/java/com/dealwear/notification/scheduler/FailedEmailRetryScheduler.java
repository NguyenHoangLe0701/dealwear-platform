package com.dealwear.notification.scheduler;

import com.dealwear.notification.entity.FailedEmail;
import com.dealwear.notification.repository.FailedEmailRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
@EnableScheduling
public class FailedEmailRetryScheduler {

    private static final String NOTIFICATION_EMAIL_TEMPLATE = "notification-email";

    private final FailedEmailRepository failedEmailRepository;
    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final ObjectMapper objectMapper;

    @Value("${spring.mail.username:}")
    private String senderEmail;

    // @Scheduled(fixedDelay = 60000) // Run every 1 minute (Disabled in favor of Kafka email-retry-events)
    public void retryFailedEmails() {
        List<FailedEmail> failedEmails = failedEmailRepository.findByRetryCountLessThan(3);
        if (failedEmails.isEmpty()) {
            return;
        }

        log.info("⏰ Found {} failed emails to retry...", failedEmails.size());

        for (FailedEmail email : failedEmails) {
            try {
                sendEmail(email);
                failedEmailRepository.delete(email);
                log.info("✅ Successfully retried and sent email to: {}", email.getRecipient());
            } catch (Exception e) {
                email.setRetryCount(email.getRetryCount() + 1);
                email.setLastError(e.getMessage());
                failedEmailRepository.save(email);
                log.error("❌ Failed to retry email to: {} (Attempt {}/3). Error: {}", 
                        email.getRecipient(), email.getRetryCount(), e.getMessage());
            }
        }
    }

    private void sendEmail(FailedEmail email) throws jakarta.mail.MessagingException, com.fasterxml.jackson.core.JsonProcessingException {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "UTF-8");

        Context context = new Context();
        context.setVariable("subject", email.getSubject());
        context.setVariable("message", email.getMessage());

        String templateName = NOTIFICATION_EMAIL_TEMPLATE;
        java.util.Set<String> allowedTemplates = java.util.Set.of(
                NOTIFICATION_EMAIL_TEMPLATE, "verification-email",
                "promotion-email", "maintenance-otp-email", "complaint-reply-email"
        );

        if (email.getMetadataJson() != null && !email.getMetadataJson().isBlank()) {
            Map<String, Object> metadata = objectMapper.readValue(
                    email.getMetadataJson(), new TypeReference<Map<String, Object>>() {}
            );
            metadata.forEach(context::setVariable);
            if (metadata.containsKey("template")) {
                String rawTemplate = (String) metadata.get("template");
                templateName = allowedTemplates.contains(rawTemplate) ? rawTemplate : NOTIFICATION_EMAIL_TEMPLATE;
            }
        }

        String htmlContent = templateEngine.process(templateName, context);

        helper.setFrom(senderEmail);
        helper.setTo(email.getRecipient() != null ? email.getRecipient().replaceAll("[\\r\\n\\t]", " ").trim() : "");
        helper.setSubject(email.getSubject() != null ? email.getSubject().replaceAll("[\\r\\n\\t]", " ").trim() : "");
        helper.setText(htmlContent, true);

        mailSender.send(mimeMessage);
    }
}
