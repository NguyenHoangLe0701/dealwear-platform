package com.dealwear.notification.controller;

import com.dealwear.notification.service.AiSupportChatbotService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Controller Hỗ Trợ Người Dùng & AI Chatbot 24/7 (User Support Controller).
 * <p>
 * Cung cấp API tương tác với AI CSKH 24/7 và gửi/quản lý vé hỗ trợ (Support Tickets).
 * </p>
 */
@RestController
@RequestMapping("/v1/notifications/support")
public class UserSupportController {

    private static final Logger log = LoggerFactory.getLogger(UserSupportController.class);
    private static final String TIMESTAMP_KEY = "timestamp";

    @Autowired
    private AiSupportChatbotService aiSupportChatbotService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    /**
     * API Trợ Lý AI CSKH 24/7 Giải Đáp Tự Động
     */
    @PostMapping("/ai-assistant")
    public ResponseEntity<Map<String, Object>> askAiAssistant(@RequestBody Map<String, String> payload) {
        String question = payload.getOrDefault("question", "Cách lấy mã giảm giá trên DealWear?");
        String answer = aiSupportChatbotService.answerSupportQuery(question);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString());
        response.put("question", question);
        response.put("aiAnswer", answer);
        response.put("responder", "DealWear AI Support Bot 24/7");

        return ResponseEntity.ok(response);
    }

    /**
     * API Người dùng tạo Ticket yêu cầu hỗ trợ mới
     */
    @PostMapping("/tickets")
    public ResponseEntity<Map<String, Object>> createTicket(@RequestHeader(value = "X-User-Id", defaultValue = "user-123") String userId,
                                                           @RequestBody Map<String, String> payload) {
        String subject = payload.getOrDefault("subject", "Yêu cầu hỗ trợ về mã giảm giá");
        String category = payload.getOrDefault("category", "GENERAL");
        String priority = payload.getOrDefault("priority", "MEDIUM");
        String message = payload.getOrDefault("message", "Nội dung chi tiết cần hỗ trợ...");

        String ticketId = UUID.randomUUID().toString();
        try {
            jdbcTemplate.update(
                    "INSERT INTO notification_schema.support_tickets (id, user_id, subject, category, priority, status) " +
                            "VALUES (?, ?, ?, ?, ?, 'OPEN')",
                    ticketId, userId, subject, category, priority
            );

            String messageId = UUID.randomUUID().toString();
            jdbcTemplate.update(
                    "INSERT INTO notification_schema.ticket_messages (id, ticket_id, sender_type, sender_id, message) " +
                            "VALUES (?, ?, 'USER', ?, ?)",
                    messageId, ticketId, userId, message
            );

            log.info("[USER SUPPORT] Đã tạo ticket mới: {} cho user: {}", ticketId, userId);
        } catch (Exception e) {
            log.error("[USER SUPPORT] Lỗi khi tạo ticket: {}", e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                "ticketId", ticketId,
                "status", "OPEN",
                "message", "Đã gửi yêu cầu hỗ trợ thành công. Đội ngũ DealWear sẽ phản hồi sớm nhất."
        ));
    }

    /**
     * API Người dùng xem danh sách Ticket của tôi
     */
    @GetMapping("/tickets")
    public ResponseEntity<Map<String, Object>> getMyTickets(@RequestHeader(value = "X-User-Id", defaultValue = "user-123") String userId) {
        List<Map<String, Object>> tickets = new ArrayList<>();
        try {
            tickets = jdbcTemplate.queryForList(
                    "SELECT * FROM notification_schema.support_tickets WHERE user_id = ? ORDER BY created_at DESC",
                    userId
            );
        } catch (Exception e) {
            log.warn("Chưa có ticket trong DB: {}", e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                "userId", userId,
                "tickets", tickets
        ));
    }
}
