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

            // Render HTML
            String htmlContent = templateEngine.process("notification-email", context);

            helper.setTo(request.getRecipient());
            helper.setSubject(request.getSubject());
            helper.setText(htmlContent, true); // true = isHtml

            mailSender.send(mimeMessage);
            log.info(">>> HTML Email sent successfully to {}", MaskingUtils.maskEmail(request.getRecipient()));
        } catch (Exception e) {
            log.error(">>> Failed to send HTML email to {}: {}", MaskingUtils.maskEmail(request.getRecipient()), e.getMessage());
            throw new RuntimeException("Email delivery failed", e);
        }
    }

    @Override
    public boolean supports(NotificationRequest.Type type) {
        return type == NotificationRequest.Type.EMAIL;
    }
}
