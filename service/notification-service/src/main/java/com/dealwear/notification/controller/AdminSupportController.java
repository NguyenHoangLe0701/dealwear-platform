package com.dealwear.notification.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Controller Quản Trị Hỗ Trợ Khách Hàng (Admin Customer Support Controller).
 * <p>
 * Cung cấp API cho Admin xem danh sách vé hỗ trợ, trả lời tin nhắn và chuyển trạng thái ticket.
 * </p>
 */
@RestController
@RequestMapping("/v1/notifications/admin/support")
public class AdminSupportController {

    private static final Logger log = LoggerFactory.getLogger(AdminSupportController.class);
    private static final String TIMESTAMP_KEY = "timestamp";
    private static final String MESSAGE_KEY = "message";

    @Autowired
    private JdbcTemplate jdbcTemplate;

    /**
     * Admin xem toàn bộ danh sách Ticket hỗ trợ
     */
    @GetMapping("/tickets")
    public ResponseEntity<Map<String, Object>> getAllTickets(@RequestParam(required = false) String status) {
        List<Map<String, Object>> tickets = new ArrayList<>();
        try {
            if (status != null && !status.isEmpty()) {
                tickets = jdbcTemplate.queryForList(
                        "SELECT * FROM notification_schema.support_tickets WHERE status = ? ORDER BY created_at DESC",
                        status.toUpperCase()
                );
            } else {
                tickets = jdbcTemplate.queryForList(
                        "SELECT * FROM notification_schema.support_tickets ORDER BY created_at DESC"
                );
            }
        } catch (Exception e) {
            log.warn("Chưa có bảng support_tickets: {}", e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                "totalTickets", tickets.size(),
                "tickets", tickets
        ));
    }

    /**
     * Admin cập nhật trạng thái Ticket (OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED)
     */
    @PutMapping("/tickets/{ticketId}/status")
    public ResponseEntity<Map<String, Object>> updateTicketStatus(@PathVariable String ticketId,
                                                                   @RequestParam String status) {
        try {
            jdbcTemplate.update(
                    "UPDATE notification_schema.support_tickets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    status.toUpperCase(), ticketId
            );
            log.info("[ADMIN SUPPORT] Đã đổi trạng thái ticket {} sang {}", ticketId, status);
        } catch (Exception e) {
            log.error("[ADMIN SUPPORT] Lỗi khi đổi trạng thái ticket: {}", e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                "ticketId", ticketId,
                "newStatus", status.toUpperCase(),
                MESSAGE_KEY, "Cập nhật trạng thái vé hỗ trợ thành công."
        ));
    }

    /**
     * Admin nhắn tin phản hồi vào Ticket hỗ trợ của người dùng
     */
    @PostMapping("/tickets/{ticketId}/reply")
    public ResponseEntity<Map<String, Object>> replyToTicket(@PathVariable String ticketId,
                                                              @RequestHeader(value = "X-Admin-Id", defaultValue = "admin-root") String adminId,
                                                              @RequestBody Map<String, String> payload) {
        String replyMessage = payload.getOrDefault(MESSAGE_KEY, "Cảm ơn bạn đã liên hệ. DealWear đã kiểm tra và xử lý xong sự cố của bạn.");

        String messageId = UUID.randomUUID().toString();
        try {
            jdbcTemplate.update(
                    "INSERT INTO notification_schema.ticket_messages (id, ticket_id, sender_type, sender_id, message) " +
                            "VALUES (?, ?, 'ADMIN', ?, ?)",
                    messageId, ticketId, adminId, replyMessage
            );

            // Tự động chuyển ticket sang RESOLVED khi admin phản hồi
            jdbcTemplate.update(
                    "UPDATE notification_schema.support_tickets SET status = 'RESOLVED', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    ticketId
            );

            log.info("[ADMIN SUPPORT] Admin {} đã phản hồi ticket: {}", adminId, ticketId);
        } catch (Exception e) {
            log.error("[ADMIN SUPPORT] Lỗi khi gửi tin nhắn phản hồi: {}", e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                "ticketId", ticketId,
                "replyStatus", "SENT",
                "ticketStatus", "RESOLVED",
                MESSAGE_KEY, "Đã gửi tin nhắn phản hồi tới người dùng thành công."
        ));
    }
}
