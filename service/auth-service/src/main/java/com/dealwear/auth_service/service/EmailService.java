package com.dealwear.auth_service.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String senderEmail;

    @Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @org.springframework.scheduling.annotation.Async
    public void sendPasswordResetEmail(String to, String token) {
        if (mailSender == null || senderEmail == null || senderEmail.isBlank()) {
            log.warn("=========================================================");
            log.warn("SMTP chưa được cấu hình đầy đủ. In mã OTP đổi mật khẩu ra Console:");
            log.warn("Gửi tới: {}", to);
            log.warn("Mã OTP đổi mật khẩu: {}", token);
            log.warn("=========================================================");
            return;
        }

        try {
            jakarta.mail.internet.MimeMessage message = mailSender.createMimeMessage();
            org.springframework.mail.javamail.MimeMessageHelper helper = new org.springframework.mail.javamail.MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(senderEmail);
            helper.setTo(to != null ? to.replaceAll("[\\r\\n\\t]", "").trim() : "");
            helper.setSubject("Yêu cầu đặt lại mật khẩu - DealWear");
            
            String htmlContent = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;\">"
                    + "<div style=\"text-align: center; margin-bottom: 20px;\">"
                    + "<h2 style=\"color: #e53e3e; margin: 0;\">DealWear Platform</h2>"
                    + "</div>"
                    + "<h3 style=\"color: #333;\">Xin chào,</h3>"
                    + "<p style=\"color: #555; line-height: 1.5;\">Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản liên kết với email này. Vui lòng sử dụng mã OTP dưới đây để tiến hành đặt lại mật khẩu của bạn:</p>"
                    + "<div style=\"text-align: center; margin: 30px 0;\">"
                    + "<span style=\"display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #e53e3e; background: #fff5f5; padding: 15px 30px; border-radius: 8px; border: 1px dashed #feb2b2;\">"
                    + token + "</span>"
                    + "</div>"
                    + "<p style=\"color: #555; line-height: 1.5;\">Mã OTP này có hiệu lực trong vòng <strong>15 phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai để đảm bảo an toàn cho tài khoản của bạn.</p>"
                    + "<hr style=\"border: none; border-top: 1px solid #eee; margin: 30px 0;\" />"
                    + "<p style=\"color: #888; font-size: 12px; text-align: center;\">Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này hoặc liên hệ với bộ phận hỗ trợ của chúng tôi.</p>"
                    + "</div>";
            
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Đã gửi email khôi phục mật khẩu tới {}", to);
        } catch (Exception e) {
            log.error("Lỗi khi gửi email khôi phục: ", e);
            log.warn("Fallback - Mã OTP đổi mật khẩu: {}", token);
        }
    }
}
