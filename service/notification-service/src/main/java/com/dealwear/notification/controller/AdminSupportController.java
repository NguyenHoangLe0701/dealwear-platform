package com.dealwear.notification.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Controller Quản Trị Hỗ Trợ Khách Hàng (Admin Customer Support Controller).
 * <p>
 * Cung cấp API cho Admin xem danh sách vé hỗ trợ, trả lời tin nhắn và chuyển trạng thái ticket.
 * Tất cả endpoint được bảo vệ bằng X-User-Role header do Spring Cloud Gateway inject.
 * </p>
 */
@RestController
@RequestMapping("/v1/notifications/admin/support")
@SuppressWarnings({"java:S5145", "java:S2629"})
public class AdminSupportController {

    private static final Logger log = LoggerFactory.getLogger(AdminSupportController.class);
    private static final String TIMESTAMP_KEY = "timestamp";
    private static final String MESSAGE_KEY = "message";
    private static final String TICKET_ID_KEY = "ticketId";
    private static final Set<String> ADMIN_ROLES = Set.of("ADMIN", "SUPER_ADMIN", "ROLE_ADMIN", "ROLE_SUPER_ADMIN");

    private final JdbcTemplate jdbcTemplate;

    public AdminSupportController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private String sanitizeForLog(String input) {
        if (input == null) return "null";
        return input.replaceAll("[\r\n]", "_");
    }

    /**
     * Kiểm tra quyền Admin từ header X-User-Role do Gateway inject.
     * Header này KHÔNG thể bị client giả mạo vì Gateway xử lý trước khi forward.
     */
    private boolean isAdmin(String userRole) {
        if (userRole == null || userRole.isBlank()) return false;
        return ADMIN_ROLES.contains(userRole.trim().toUpperCase());
    }

    private ResponseEntity<Map<String, Object>> forbidden() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                MESSAGE_KEY, "Truy cập bị từ chối. Bạn không có quyền Admin để thực hiện thao tác này."
        ));
    }

    /**
     * Admin xem toàn bộ danh sách Ticket hỗ trợ
     */
    @GetMapping("/tickets")
    public ResponseEntity<Map<String, Object>> getAllTickets(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @RequestParam(required = false) String status) {
        if (!isAdmin(userRole)) { log.warn("[ADMIN SUPPORT] Truy cập trái phép GET /tickets - Role: {}", sanitizeForLog(userRole)); return forbidden(); }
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

            for (Map<String, Object> t : tickets) {
                String ticketId = (String) t.get("id");
                if (ticketId != null) {
                    List<Map<String, Object>> msgs = jdbcTemplate.queryForList(
                            "SELECT id, sender_type, sender_id, message, created_at FROM notification_schema.ticket_messages " +
                            "WHERE ticket_id = ? ORDER BY created_at ASC",
                            ticketId
                    );
                    t.put("messages", msgs);
                }
            }
        } catch (Exception e) {
            log.warn("Chưa có bảng support_tickets hoặc ticket_messages: {}", e.getMessage());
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
    public ResponseEntity<Map<String, Object>> updateTicketStatus(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @PathVariable String ticketId,
            @RequestParam String status) {
        if (!isAdmin(userRole)) { log.warn("[ADMIN SUPPORT] Truy cập trái phép PUT /tickets/{}/status - Role: {}", sanitizeForLog(ticketId), sanitizeForLog(userRole)); return forbidden(); }
        try {
            jdbcTemplate.update(
                    "UPDATE notification_schema.support_tickets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    status.toUpperCase(), ticketId
            );
            log.info("[ADMIN SUPPORT] Đã đổi trạng thái ticket {} sang {}", sanitizeForLog(ticketId), sanitizeForLog(status));
        } catch (Exception e) {
            log.error("[ADMIN SUPPORT] Lỗi khi đổi trạng thái ticket: {}", e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                TICKET_ID_KEY, ticketId,
                "newStatus", status.toUpperCase(),
                MESSAGE_KEY, "Cập nhật trạng thái vé hỗ trợ thành công."
        ));
    }

    /**
     * Admin nhắn tin phản hồi vào Ticket hỗ trợ của người dùng
     */
    @PostMapping("/tickets/{ticketId}/reply")
    public ResponseEntity<Map<String, Object>> replyToTicket(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @RequestHeader(value = "X-User-Id", defaultValue = "admin") String adminId,
            @PathVariable String ticketId,
            @RequestBody Map<String, String> payload) {
        if (!isAdmin(userRole)) { log.warn("[ADMIN SUPPORT] Truy cập trái phép POST /tickets/{}/reply - Role: {}", sanitizeForLog(ticketId), sanitizeForLog(userRole)); return forbidden(); }
        String rawReply = payload.getOrDefault(MESSAGE_KEY, "Cảm ơn bạn đã liên hệ. DealWear đã kiểm tra và xử lý xong sự cố của bạn.").trim();
        String replyMessage = sanitizeHtml(rawReply);
        // [MED-3] Giới hạn độ dài phản hồi Admin — tránh insert quá lớn
        if (replyMessage.length() > 5000) {
            replyMessage = replyMessage.substring(0, 5000);
        }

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

            log.info("[ADMIN SUPPORT] Admin {} đã phản hồi ticket: {}", sanitizeForLog(adminId), sanitizeForLog(ticketId));
        } catch (Exception e) {
            log.error("[ADMIN SUPPORT] Lỗi khi gửi tin nhắn phản hồi: {}", e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                TICKET_ID_KEY, ticketId,
                "replyStatus", "SENT",
                "ticketStatus", "RESOLVED",
                MESSAGE_KEY, "Đã gửi tin nhắn phản hồi tới người dùng thành công."
        ));
    }

    /**
     * Admin xóa một vé hỗ trợ khỏi Database
     */
    @DeleteMapping("/tickets/{ticketId}")
    public ResponseEntity<Map<String, Object>> deleteTicket(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @PathVariable String ticketId) {
        if (!isAdmin(userRole)) { log.warn("[ADMIN SUPPORT] Truy cập trái phép DELETE /tickets/{} - Role: {}", sanitizeForLog(ticketId), sanitizeForLog(userRole)); return forbidden(); }
        try {
            jdbcTemplate.update(
                    "DELETE FROM notification_schema.ticket_messages WHERE ticket_id = ?",
                    ticketId
            );
            int rows = jdbcTemplate.update(
                    "DELETE FROM notification_schema.support_tickets WHERE id = ?",
                    ticketId
            );
            log.info("[ADMIN SUPPORT] Đã xóa ticket {} (ảnh hưởng {} dòng)", sanitizeForLog(ticketId), rows);
        } catch (Exception e) {
            log.error("[ADMIN SUPPORT] Lỗi khi xóa ticket {}: {}", sanitizeForLog(ticketId), e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                    TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                    MESSAGE_KEY, "Lỗi hệ thống khi xóa vé hỗ trợ. Vui lòng thử lại sau."
            ));
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                TICKET_ID_KEY, ticketId,
                MESSAGE_KEY, "Đã xóa vé hỗ trợ vĩnh viễn khỏi cơ sở dữ liệu thành công."
        ));
    }

    /**
     * Admin xóa toàn bộ vé hỗ trợ khỏi Database
     */
    @DeleteMapping("/tickets")
    public ResponseEntity<Map<String, Object>> deleteAllTickets(
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAdmin(userRole)) { log.warn("[ADMIN SUPPORT] Truy cập trái phép DELETE /tickets (all) - Role: {}", sanitizeForLog(userRole)); return forbidden(); }
        try {
            jdbcTemplate.update("DELETE FROM notification_schema.ticket_messages");
            int rows = jdbcTemplate.update("DELETE FROM notification_schema.support_tickets");
            log.info("[ADMIN SUPPORT] Đã xóa toàn bộ {} tickets", rows);
        } catch (Exception e) {
            log.error("[ADMIN SUPPORT] Lỗi khi xóa tất cả tickets: {}", e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                    TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                    MESSAGE_KEY, "Lỗi hệ thống khi xóa toàn bộ vé hỗ trợ. Vui lòng thử lại sau."
            ));
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                MESSAGE_KEY, "Đã xóa tất cả vé hỗ trợ khỏi cơ sở dữ liệu thành công."
        ));
    }

    private String sanitizeHtml(String input) {
        if (input == null) return "";
        return input.trim()
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#x27;");
    }
}
