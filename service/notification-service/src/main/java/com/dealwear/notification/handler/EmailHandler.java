package com.dealwear.notification.handler;

import com.dealwear.notification.dto.NotificationRequest;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import com.dealwear.notification.util.MaskingUtils;

@Component
@Slf4j
@RequiredArgsConstructor
public class EmailHandler implements NotificationHandler {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Override
    public void handle(NotificationRequest request) {
        log.info(">>> SENDING HTML EMAIL to: [{}]", MaskingUtils.maskEmail(request.getRecipient()));
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "UTF-8");

            // Prepare Thymeleaf Context
            Context context = new Context();
            context.setVariable("subject", request.getSubject());
            context.setVariable("message", request.getMessage());
            
            // Add all extra metadata to context
            if (request.getMetadata() != null) {
                request.getMetadata().forEach(context::setVariable);
            }

            // Decide which template to use (default to notification-email)
            String templateName = (request.getMetadata() != null && request.getMetadata().containsKey("template"))
                    ? (String) request.getMetadata().get("template")
                    : "notification-email";

            // Render HTML
            String htmlContent = templateEngine.process(templateName, context);

            helper.setTo(request.getRecipient());
            helper.setSubject(request.getSubject());
            helper.setText(htmlContent, true); // true = isHtml

            mailSender.send(mimeMessage);
            log.info(">>> HTML Email ({}) sent successfully to {}", templateName, MaskingUtils.maskEmail(request.getRecipient()));
        } catch (Exception e) {
            log.error(">>> Email delivery failed to {}: {}", MaskingUtils.maskEmail(request.getRecipient()), e.getMessage());
            throw new IllegalStateException("Could not send email to " + MaskingUtils.maskEmail(request.getRecipient()), e);
        }
    }

    @Override
    public boolean supports(NotificationRequest.Type type) {
        return type == NotificationRequest.Type.EMAIL;
    }
}
