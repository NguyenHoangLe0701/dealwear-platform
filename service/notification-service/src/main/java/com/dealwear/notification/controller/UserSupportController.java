package com.dealwear.notification.controller;

import com.dealwear.notification.service.AiSupportChatbotService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Controller Hỗ Trợ Người Dùng & AI Chatbot 24/7 (User Support Controller).
 * <p>
 * Cung cấp API tương tác với AI CSKH 24/7 và gửi/quản lý vé hỗ trợ (Support Tickets),
 * tự động trích xuất IP và phân loại mức độ khẩn cấp (Priority).
 * </p>
 */
@RestController
@RequestMapping("/v1/notifications/support")
@SuppressWarnings({"java:S5145", "java:S2629"})
public class UserSupportController {

    private static final Logger log = LoggerFactory.getLogger(UserSupportController.class);
    private static final String TIMESTAMP_KEY = "timestamp";
    private static final String MESSAGE_KEY = "message";
    private static final String TICKET_ID_KEY = "ticketId";
    private static final String GENERAL_CATEGORY = "GENERAL";
    private static final String GUEST_USER = "guest-user";
    private static final String ANONYMOUS_USER = "anonymous";
    private static final String GUEST_PREFIX = "guest:";

    private final AiSupportChatbotService aiSupportChatbotService;
    private final JdbcTemplate jdbcTemplate;

    public UserSupportController(AiSupportChatbotService aiSupportChatbotService, JdbcTemplate jdbcTemplate) {
        this.aiSupportChatbotService = aiSupportChatbotService;
        this.jdbcTemplate = jdbcTemplate;
    }

    private String sanitizeForLog(String input) {
        if (input == null) return "null";
        return input.replaceAll("[\r\n]", "_");
    }

    private static final Set<String> ALLOWED_CATEGORIES = Set.of(
            "VOUCHER", "ACCOUNT", "TECHNICAL", "FEEDBACK", GENERAL_CATEGORY, "SECONDHAND", "PAYMENT"
    );

    // Rate limit AI Chatbot: Tối đa 10 câu hỏi / phút / IP
    private static final int AI_RATE_LIMIT = 10;
    private static final long AI_RATE_WINDOW_MS = 60_000L;
    private static final ConcurrentHashMap<String, long[]> aiRateLimitMap = new ConcurrentHashMap<>();

    private boolean isMemberUser(String userIdHeader) {
        return userIdHeader != null && !userIdHeader.isBlank()
                && !GUEST_USER.equalsIgnoreCase(userIdHeader)
                && !ANONYMOUS_USER.equalsIgnoreCase(userIdHeader);
    }

    private String resolveEffectiveUserId(String userIdHeader, String clientIp) {
        if (isMemberUser(userIdHeader)) {
            return userIdHeader.trim();
        }
        return GUEST_PREFIX + clientIp;
    }

    private String determinePriority(String category, String subject, String message, boolean isMember) {
        String combinedText = (subject + " " + message).toLowerCase();
        if ("PAYMENT".equalsIgnoreCase(category)
                || combinedText.contains("mất tiền")
                || combinedText.contains("khẩn cấp")
                || combinedText.contains("gấp")
                || combinedText.contains("bị khóa")
                || combinedText.contains("lỗi thanh toán")
                || combinedText.contains("lừa đảo")
                || combinedText.contains("hack")) {
            return "URGENT";
        }
        return isMember ? "HIGH" : "MEDIUM";
    }

    private ResponseEntity<Map<String, Object>> checkTicketSpamLimits(String effectiveUserId) {
        try {
            Integer recentCount = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM notification_schema.support_tickets " +
                    "WHERE user_id = ? AND created_at > (CURRENT_TIMESTAMP - INTERVAL '5 minutes')",
                    Integer.class,
                    effectiveUserId
            );
            if (recentCount != null && recentCount >= 3) {
                log.warn("[ANTI-SPAM] User/IP {} bị chặn vì tạo quá 3 vé trong 5 phút", sanitizeForLog(effectiveUserId));
                return ResponseEntity.status(429).body(Map.of(
                        TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                        MESSAGE_KEY, "Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng chờ 5 phút trước khi tạo vé mới."
                ));
            }

            Integer openCount = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM notification_schema.support_tickets " +
                    "WHERE user_id = ? AND status = 'OPEN'",
                    Integer.class,
                    effectiveUserId
            );
            if (openCount != null && openCount >= 5) {
                log.warn("[ANTI-SPAM] User/IP {} có quá 5 vé OPEN đang chờ xử lý", sanitizeForLog(effectiveUserId));
                return ResponseEntity.status(400).body(Map.of(
                        TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                        MESSAGE_KEY, "Bạn đang có 5 vé hỗ trợ chưa xử lý. Vui lòng chờ Admin phản hồi trước khi tạo thêm vé mới."
                ));
            }
        } catch (Exception e) {
            log.warn("[ANTI-SPAM CHECK] Bỏ qua kiểm tra tần suất nếu schema chưa sẵn sàng: {}", e.getMessage());
        }
        return null;
    }

    /**
     * Kiểm tra rate limit AI chatbot theo IP.
     * Có cơ chế tự động dọn dẹp bộ nhớ (Eviction) tránh Memory Leak / DoS.
     * @return true nếu bị chặn (vượt giới hạn), false nếu cho phép
     */
    private boolean isAiRateLimited(String clientIp) {
        long now = System.currentTimeMillis();
        if (aiRateLimitMap.size() > 500) {
            aiRateLimitMap.entrySet().removeIf(entry -> now - entry.getValue()[0] > AI_RATE_WINDOW_MS);
        }
        aiRateLimitMap.compute(clientIp, (ip, window) -> {
            if (window == null || now - window[0] > AI_RATE_WINDOW_MS) {
                return new long[]{now, 1};
            }
            window[1]++;
            return window;
        });
        long[] window = aiRateLimitMap.get(clientIp);
        return window != null && window[1] > AI_RATE_LIMIT;
    }

    /**
     * Trích xuất địa chỉ Client IP thực tế từ Gateway / Reverse Proxy.
     * Ưu tiên X-Real-IP do Gateway thiết lập để chống IP Spoofing từ phía Client.
     */
    private String extractClientIp(String xForwardedFor, String xRealIp, HttpServletRequest request) {
        String clientIp = null;
        if (xRealIp != null && !xRealIp.isBlank() && !"unknown".equalsIgnoreCase(xRealIp.trim())) {
            clientIp = xRealIp.trim();
        } else if (xForwardedFor != null && !xForwardedFor.isBlank() && !"unknown".equalsIgnoreCase(xForwardedFor.trim())) {
            String[] ips = xForwardedFor.split(",");
            clientIp = ips[ips.length - 1].trim();
        } else if (request != null) {
            clientIp = request.getRemoteAddr();
        }
        if (clientIp == null || clientIp.isBlank() || "0:0:0:0:0:0:0:1".equals(clientIp)) {
            clientIp = "127.0.0.1";
        }
        return clientIp;
    }

    /**
     * API Trợ Lý AI CSKH 24/7 Giải Đáp Tự Động
     */
    @PostMapping("/ai-assistant")
    public ResponseEntity<Map<String, Object>> askAiAssistant(
            @RequestHeader(value = "X-Forwarded-For", required = false) String xForwardedFor,
            @RequestHeader(value = "X-Real-IP", required = false) String xRealIp,
            HttpServletRequest request,
            @RequestBody Map<String, String> payload) {

        String clientIp = extractClientIp(xForwardedFor, xRealIp, request);
        if (isAiRateLimited(clientIp)) {
            log.warn("[AI RATE LIMIT] IP {} đã gửi quá 10 câu hỏi/phút", sanitizeForLog(clientIp));
            return ResponseEntity.status(429).body(Map.of(
                    TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                    MESSAGE_KEY, "Bạn đã gửi quá nhiều câu hỏi. Vui lòng chờ 1 phút rồi thử lại."
            ));
        }

        String question = payload != null ? payload.getOrDefault("question", "").trim() : "";
        if (question.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of(
                    TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                    MESSAGE_KEY, "Vui lòng nhập câu hỏi của bạn."
            ));
        }
        if (question.length() > 500) {
            question = question.substring(0, 500);
        }

        String answer = aiSupportChatbotService.answerSupportQuery(question);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString());
        response.put("question", question);
        response.put("aiAnswer", answer);
        response.put("responder", "DealWear AI Support Bot 24/7");

        return ResponseEntity.ok(response);
    }

    /**
     * API Người dùng tạo Ticket yêu cầu hỗ trợ mới (Tự động nhận diện IP & Phân loại ưu tiên)
     */
    @PostMapping("/tickets")
    public ResponseEntity<Map<String, Object>> createTicket(
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
            @RequestHeader(value = "X-User-Email", required = false) String userEmailHeader,
            @RequestHeader(value = "X-Forwarded-For", required = false) String xForwardedFor,
            @RequestHeader(value = "X-Real-IP", required = false) String xRealIp,
            HttpServletRequest request,
            @RequestBody Map<String, String> payload) {

        if (payload == null) {
            return ResponseEntity.badRequest().body(Map.of(MESSAGE_KEY, "Dữ liệu yêu cầu không hợp lệ."));
        }

        String clientIp = extractClientIp(xForwardedFor, xRealIp, request);
        boolean isMember = isMemberUser(userIdHeader);
        String effectiveUserId = resolveEffectiveUserId(userIdHeader, clientIp);

        String rawSubject = payload.getOrDefault("subject", "").trim();
        String category = payload.getOrDefault("category", GENERAL_CATEGORY).trim().toUpperCase();
        String rawMessage = payload.getOrDefault(MESSAGE_KEY, "").trim();

        String subject = sanitizeHtml(rawSubject);
        String message = sanitizeHtml(rawMessage);

        if (subject.isEmpty() || message.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of(
                    TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                    MESSAGE_KEY, "Chủ đề và nội dung chi tiết không được để trống."
            ));
        }
        if (subject.length() > 200) {
            subject = subject.substring(0, 200);
        }
        if (message.length() > 3000) {
            message = message.substring(0, 3000);
        }
        if (!ALLOWED_CATEGORIES.contains(category)) {
            category = GENERAL_CATEGORY;
        }

        String priority = determinePriority(category, subject, message, isMember);

        ResponseEntity<Map<String, Object>> spamCheckError = checkTicketSpamLimits(effectiveUserId);
        if (spamCheckError != null) {
            return spamCheckError;
        }

        String ticketId = UUID.randomUUID().toString();
        try {
            jdbcTemplate.update(
                    "INSERT INTO notification_schema.support_tickets (id, user_id, subject, category, priority, status) " +
                            "VALUES (?, ?, ?, ?, ?, 'OPEN')",
                    ticketId, effectiveUserId, subject, category, priority
            );

            String messageId = UUID.randomUUID().toString();
            String metaHeader = "IP: " + clientIp + (userEmailHeader != null && !userEmailHeader.isBlank() ? " | Email: " + userEmailHeader.trim() : "");
            String storedMessage = message.contains("IP:") || message.contains("Email:") ? message : metaHeader + "\n\n" + message;

            jdbcTemplate.update(
                    "INSERT INTO notification_schema.ticket_messages (id, ticket_id, sender_type, sender_id, message) " +
                            "VALUES (?, ?, 'USER', ?, ?)",
                    messageId, ticketId, effectiveUserId, storedMessage
            );

            log.info("[USER SUPPORT] Đã tạo ticket mới: {} [Priority: {}] cho: {}***",
                    ticketId, priority, effectiveUserId.length() > 8 ? effectiveUserId.substring(0, 8) : effectiveUserId);
        } catch (Exception e) {
            log.error("[USER SUPPORT] Lỗi khi tạo ticket: {}", e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                    TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                    MESSAGE_KEY, "Lỗi máy chủ khi lưu vé hỗ trợ. Vui lòng thử lại sau."
            ));
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                TICKET_ID_KEY, ticketId,
                "priority", priority,
                "status", "OPEN",
                MESSAGE_KEY, "Đã gửi yêu cầu hỗ trợ thành công. Đội ngũ DealWear sẽ phản hồi sớm nhất."
        ));
    }

    /**
     * API Người dùng xem danh sách Ticket của tôi (Theo User ID hoặc IP Guest)
     */
    @GetMapping("/tickets")
    public ResponseEntity<Map<String, Object>> getMyTickets(
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
            @RequestHeader(value = "X-Forwarded-For", required = false) String xForwardedFor,
            @RequestHeader(value = "X-Real-IP", required = false) String xRealIp,
            HttpServletRequest request) {

        String clientIp = extractClientIp(xForwardedFor, xRealIp, request);
        String effectiveUserId = resolveEffectiveUserId(userIdHeader, clientIp);

        List<Map<String, Object>> tickets = new ArrayList<>();
        try {
            tickets = jdbcTemplate.queryForList(
                    "SELECT * FROM notification_schema.support_tickets WHERE user_id = ? ORDER BY created_at DESC",
                    effectiveUserId
            );
        } catch (Exception e) {
            log.warn("Chưa có ticket trong DB: {}", e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                "userId", effectiveUserId,
                "tickets", tickets
        ));
    }

    /**
     * API Người dùng đóng/xóa vé hỗ trợ của mình khỏi Database
     */
    @DeleteMapping("/tickets/{ticketId}")
    public ResponseEntity<Map<String, Object>> deleteMyTicket(
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
            @RequestHeader(value = "X-Forwarded-For", required = false) String xForwardedFor,
            @RequestHeader(value = "X-Real-IP", required = false) String xRealIp,
            HttpServletRequest request,
            @PathVariable String ticketId) {

        String clientIp = extractClientIp(xForwardedFor, xRealIp, request);
        String effectiveUserId = resolveEffectiveUserId(userIdHeader, clientIp);

        try {
            jdbcTemplate.update(
                    "DELETE FROM notification_schema.ticket_messages WHERE ticket_id = ?",
                    ticketId
            );
            int rows = jdbcTemplate.update(
                    "DELETE FROM notification_schema.support_tickets WHERE id = ? AND user_id = ?",
                    ticketId, effectiveUserId
            );
            if (rows == 0) {
                log.warn("[USER SUPPORT] User/IP {} cố xóa ticket {} không thuộc sở hữu của mình", sanitizeForLog(effectiveUserId), sanitizeForLog(ticketId));
                return ResponseEntity.status(403).body(Map.of(
                        TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                        MESSAGE_KEY, "Bạn không có quyền xóa vé hỗ trợ này."
                ));
            }
            log.info("[USER SUPPORT] User/IP {} đã xóa ticket {}", sanitizeForLog(effectiveUserId), sanitizeForLog(ticketId));
        } catch (Exception e) {
            log.error("[USER SUPPORT] Lỗi khi xóa ticket {}: {}", sanitizeForLog(ticketId), e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                    TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                    MESSAGE_KEY, "Lỗi hệ thống khi xóa vé hỗ trợ. Vui lòng thử lại sau."
            ));
        }

        return ResponseEntity.ok(Map.of(
                TIMESTAMP_KEY, Instant.now(java.time.Clock.systemUTC()).toString(),
                TICKET_ID_KEY, ticketId,
                MESSAGE_KEY, "Đã xóa vé hỗ trợ thành công."
        ));
    }

    /**
     * Làm sạch dữ liệu HTML/Script để chống Stored XSS
     */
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
