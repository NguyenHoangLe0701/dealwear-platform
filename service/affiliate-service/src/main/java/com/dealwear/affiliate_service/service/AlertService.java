package com.dealwear.affiliate_service.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.util.Map;
import java.util.HashMap;

@Service
@Slf4j
public class AlertService {

    @Value("${alert.telegram.bot-token:}")
    private String telegramBotToken;

    @Value("${alert.telegram.chat-id:}")
    private String telegramChatId;

    private final RestTemplate restTemplate = new RestTemplate();

    public void sendAlert(String message) {
        if (telegramBotToken == null || telegramBotToken.isEmpty() || telegramChatId == null || telegramChatId.isEmpty()) {
            log.warn("Telegram bot token or chat ID is missing. Alert not sent: {}", message);
            return;
        }

        try {
            String url = "https://api.telegram.org/bot" + telegramBotToken + "/sendMessage";
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            Map<String, String> body = new HashMap<>();
            body.put("chat_id", telegramChatId);
            body.put("text", "🚨 [AFFILIATE PRODUCTION ALERT]\n\n" + message);
            
            HttpEntity<Map<String, String>> request = new HttpEntity<>(body, headers);
            
            restTemplate.postForObject(url, request, String.class);
            log.info("Alert sent to Telegram successfully");
        } catch (Exception e) {
            log.error("Failed to send alert to Telegram: {}", e.getMessage());
        }
    }
}
