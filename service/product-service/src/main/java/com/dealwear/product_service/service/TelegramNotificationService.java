package com.dealwear.product_service.service;

import com.dealwear.product_service.dto.ContactLeadRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
public class TelegramNotificationService {

    @Value("${telegram.bot.token:}")
    private String botToken;

    @Value("${telegram.bot.chat-id:}")
    private String chatId;

    @Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    private final RestTemplate restTemplate;

    public TelegramNotificationService() {
        org.springframework.http.client.SimpleClientHttpRequestFactory factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000); // 3s connect timeout
        factory.setReadTimeout(5000);    // 5s read timeout
        this.restTemplate = new RestTemplate(factory);
    }

    public void sendLeadAlert(ContactLeadRequest request) {
        log.info("Preparing Telegram notification for product: {}", request.getProductName());

        if (!StringUtils.hasText(botToken) || !StringUtils.hasText(chatId)) {
            log.warn("Telegram bot token or chat ID is not configured. Skipping real Telegram message dispatch.");
            return;
        }

        try {
            String message = formatMessage(request);
            String url = String.format("https://api.telegram.org/bot%s/sendMessage", botToken);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> body = new HashMap<>();
            body.put("chat_id", chatId);
            body.put("text", message);
            body.put("parse_mode", "HTML");
            body.put("disable_web_page_preview", false);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("Telegram lead notification sent successfully!");
            } else {
                log.error("Failed to send Telegram notification. Status code: {}", response.getStatusCode());
            }
        } catch (Exception e) {
            log.error("Error occurred while sending Telegram notification: {}", e.getMessage());
        }
    }

    private String formatMessage(ContactLeadRequest request) {
        String customerName = StringUtils.hasText(request.getCustomerName()) ? request.getCustomerName() : "Khách ẩn danh";
        String customerPhone = StringUtils.hasText(request.getCustomerPhone()) ? request.getCustomerPhone() : "Chưa cung cấp";
        String customerEmail = StringUtils.hasText(request.getCustomerEmail()) ? request.getCustomerEmail() : "Chưa liên kết Email";
        String shopName = StringUtils.hasText(request.getShopName()) ? request.getShopName() : "Shop Đối tác";
        String discountCode = StringUtils.hasText(request.getDiscountCode()) ? request.getDiscountCode() : "Không áp dụng";
        String channel = StringUtils.hasText(request.getChannel()) ? request.getChannel() : "TELEGRAM";
        
        boolean isMember = "VERIFIED_MEMBER".equalsIgnoreCase(request.getAccountStatus());
        String memberBadge = isMember 
                ? "✅ <b>Tài khoản DealWear Verified</b>" 
                : "👤 <i>Khách vãng lai (Guest)</i>";

        String formattedPrice = (request.getDealwearPrice() != null && request.getDealwearPrice().compareTo(java.math.BigDecimal.ZERO) > 0)
                ? String.format("%,.0f đ", request.getDealwearPrice())
                : "Tư vấn Outfit";

        String template = """
                🔔 <b>[YÊU CẦU LIÊN HỆ MỚI]</b>
                ━━━━━━━━━━━━━━━━━━━━━━
                🛒 <b>Bài đăng / Sản phẩm</b>: %s
                💰 <b>Giá</b>: %s (Mã ưu đãi: <code>%s</code>)
                🏪 <b>Cửa hàng</b>: %s
                ━━━━━━━━━━━━━━━━━━━━━━
                👤 <b>Khách hàng</b>: %s
                📧 <b>Email tài khoản</b>: <code>%s</code>
                📞 <b>SĐT / Zalo</b>: <code>%s</code>
                🛡️ <b>Trạng thái</b>: %s
                🧭 <b>Kênh yêu cầu</b>: %s
                
                🔗 <i>Xem chi tiết tại: <a href="%s/jdm-prints/%d">DealWear Platform</a></i>""";

        return String.format(template,
                request.getProductName(),
                formattedPrice,
                discountCode,
                shopName,
                customerName,
                customerEmail,
                customerPhone,
                memberBadge,
                channel,
                frontendUrl,
                request.getProductId()
        );
    }
}
