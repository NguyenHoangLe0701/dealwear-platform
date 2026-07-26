package com.dealwear.product_service.service;

import com.dealwear.product_service.dto.*;
import com.dealwear.product_service.entity.SupportTicket;
import com.dealwear.product_service.entity.TicketReply;
import com.dealwear.product_service.exception.ResourceNotFoundException;
import com.dealwear.product_service.repository.SupportTicketRepository;
import com.dealwear.product_service.repository.TicketReplyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class SupportTicketService {

    private final SupportTicketRepository ticketRepository;
    private final TicketReplyRepository replyRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    private static final String NOTIFICATION_SERVICE_URL = "http://localhost:8084/api/v1/notifications/public/contact";

    @Transactional
    public SupportTicketResponse submitTicket(SupportTicketRequest request) {
        log.info("Submitting new support ticket from customer: {}", request.getCustomerName());

        // 1. Anti-spam Honeypot Check (Silent Rejection)
        if (request.getWebsiteHoneypot() != null && !request.getWebsiteHoneypot().trim().isEmpty()) {
            log.warn("[ANTI-SPAM] Honeypot field filled by potential bot (ip/email: {}). Performing silent rejection.", request.getCustomerEmail());
            return SupportTicketResponse.builder()
                    .id("TICK-" + System.currentTimeMillis())
                    .ticketCode("DW-2026-" + ((int)(Math.random() * 8999) + 1000))
                    .customerName(request.getCustomerName())
                    .name(request.getCustomerName())
                    .customerEmail(request.getCustomerEmail())
                    .email(request.getCustomerEmail())
                    .topic(request.getTopic())
                    .message(request.getMessage())
                    .status("NEW")
                    .priority("NORMAL")
                    .isRead(false)
                    .read(false)
                    .createdAt(LocalDateTime.now())
                    .date(LocalDateTime.now())
                    .replies(Collections.emptyList())
                    .build();
        }

        // 2. Generate unique IDs and ticket code
        String id;
        do {
            id = String.format("TICK-%04d", (int) (Math.random() * 8999) + 1000);
        } while (ticketRepository.existsById(id));

        String ticketCode;
        do {
            ticketCode = String.format("DW-2026-%04d", (int) (Math.random() * 8999) + 1000);
        } while (ticketRepository.findByTicketCode(ticketCode).isPresent());

        SupportTicket ticket = SupportTicket.builder()
                .id(id)
                .ticketCode(ticketCode)
                .customerName(request.getCustomerName())
                .customerEmail(request.getCustomerEmail())
                .topic(request.getTopic())
                .message(request.getMessage())
                .status("NEW")
                .priority(request.getPriority() != null && !request.getPriority().isEmpty() ? request.getPriority() : "NORMAL")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        SupportTicket saved = ticketRepository.save(ticket);
        log.info("Successfully saved support ticket: {} ({})", saved.getId(), saved.getTicketCode());

        // 3. Trigger email notification to Admin asynchronously
        sendNotificationAsync(saved.getCustomerName(), saved.getCustomerEmail(), saved.getTopic(), saved.getMessage());

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<SupportTicketResponse> getTickets(String status, Boolean isRead, String search, Pageable pageable) {
        String filterStatus = (status == null || "ALL".equalsIgnoreCase(status) || status.trim().isEmpty()) ? null : status.toUpperCase();
        return ticketRepository.findTickets(filterStatus, isRead, search, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public SupportTicketResponse getTicketById(String id) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khiếu nại/yêu cầu hỗ trợ với mã: " + id));
        return toResponse(ticket);
    }

    @Transactional(readOnly = true)
    public SupportTicketResponse trackTicket(String ticketCode, String email) {
        SupportTicket ticket = ticketRepository.findByTicketCode(ticketCode)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu hỗ trợ với mã số: " + ticketCode));

        if (!ticket.getCustomerEmail().equalsIgnoreCase(email.trim())) {
            throw new IllegalArgumentException("Email không khớp với thông tin trên phiếu hỗ trợ.");
        }
        return toResponse(ticket);
    }

    @Transactional
    public SupportTicketResponse updateStatus(String id, String status) {
        log.info("[ADMIN] Updating support ticket {} status to {}", id, status);
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu hỗ trợ với mã: " + id));

        ticket.setStatus(status.toUpperCase());
        ticket.setUpdatedAt(LocalDateTime.now());
        return toResponse(ticketRepository.save(ticket));
    }

    @Transactional
    public SupportTicketResponse markAsRead(String id, Boolean isRead) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu hỗ trợ với mã: " + id));

        ticket.setIsRead(isRead != null ? isRead : true);
        ticket.setUpdatedAt(LocalDateTime.now());
        return toResponse(ticketRepository.save(ticket));
    }

    @Transactional
    public void markAllAsRead() {
        log.info("[ADMIN] Marking all unread support tickets as read");
        List<SupportTicket> unreadList = ticketRepository.findAll().stream()
                .filter(t -> !Boolean.TRUE.equals(t.getIsRead()))
                .collect(Collectors.toList());
        for (SupportTicket t : unreadList) {
            t.setIsRead(true);
            t.setUpdatedAt(LocalDateTime.now());
        }
        ticketRepository.saveAll(unreadList);
    }

    @Transactional
    public void deleteTicket(String id) {
        log.info("[ADMIN] Deleting support ticket: {}", id);
        if (!ticketRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy yêu cầu hỗ trợ với mã: " + id);
        }
        ticketRepository.deleteById(id);
    }

    @Transactional
    public SupportTicketResponse replyToTicket(String id, TicketReplyRequest request, String adminName) {
        log.info("[ADMIN] Replying to support ticket {} by {}", id, adminName);
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu hỗ trợ với mã: " + id));

        String replyId = String.format("REP-%04d", (int) (Math.random() * 8999) + 1000);
        String sender = (adminName != null && !adminName.isEmpty()) ? adminName : "DealWear Support Team";

        TicketReply reply = TicketReply.builder()
                .id(replyId)
                .ticket(ticket)
                .senderType("ADMIN")
                .senderName(sender)
                .message(request.getMessage())
                .createdAt(LocalDateTime.now())
                .build();

        replyRepository.save(reply);
        ticket.getReplies().add(reply);
        ticket.setStatus("RESOLVED");
        ticket.setIsRead(true);
        ticket.setUpdatedAt(LocalDateTime.now());

        SupportTicket saved = ticketRepository.save(ticket);

        // Notify customer via email asynchronously
        sendCustomerReplyEmailAsync(ticket.getCustomerName(), ticket.getCustomerEmail(), ticket.getTicketCode(), ticket.getTopic(), request.getMessage());

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("unreadCount", ticketRepository.countByIsReadFalse());
        stats.put("totalCount", ticketRepository.count());
        return stats;
    }

    private void sendNotificationAsync(String name, String email, String topic, String message) {
        CompletableFuture.runAsync(() -> {
            try {
                Map<String, String> payload = new HashMap<>();
                payload.put("name", name);
                payload.put("email", email);
                payload.put("topic", topic);
                payload.put("message", message);
                restTemplate.postForObject(NOTIFICATION_SERVICE_URL, payload, String.class);
                log.info("[ASYNC] Sent ticket notification email request to notification-service successfully.");
            } catch (Exception e) {
                log.warn("[ASYNC] Failed to call notification-service (email notification skipped): {}", e.getMessage());
            }
        });
    }

    private void sendCustomerReplyEmailAsync(String name, String email, String ticketCode, String topic, String replyMessage) {
        CompletableFuture.runAsync(() -> {
            try {
                Map<String, String> payload = new HashMap<>();
                payload.put("name", name);
                payload.put("email", email);
                payload.put("topic", "[PHẢN HỒI KHIẾU NẠI " + ticketCode + "] " + topic);
                payload.put("message", "Chào " + name + ",\n\nDealWear Support Team đã gửi phản hồi cho yêu cầu hỗ trợ [" + ticketCode + "] của bạn:\n\n\"" + replyMessage + "\"\n\nTrân trọng,\nĐội ngũ CSKH DealWear.");
                restTemplate.postForObject(NOTIFICATION_SERVICE_URL, payload, String.class);
                log.info("[ASYNC] Sent reply email to customer via notification-service successfully.");
            } catch (Exception e) {
                log.warn("[ASYNC] Failed to call notification-service for customer reply: {}", e.getMessage());
            }
        });
    }

    private SupportTicketResponse toResponse(SupportTicket ticket) {
        List<TicketReply> replyEntities = replyRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId());
        List<TicketReplyResponse> replyResponses = replyEntities.stream()
                .map(r -> TicketReplyResponse.builder()
                        .id(r.getId())
                        .ticketId(ticket.getId())
                        .senderType(r.getSenderType())
                        .senderName(r.getSenderName())
                        .message(r.getMessage())
                        .createdAt(r.getCreatedAt())
                        .date(r.getCreatedAt()) // alias for FE
                        .build())
                .collect(Collectors.toList());

        return SupportTicketResponse.builder()
                .id(ticket.getId())
                .ticketCode(ticket.getTicketCode())
                .customerName(ticket.getCustomerName())
                .name(ticket.getCustomerName()) // alias for FE
                .customerEmail(ticket.getCustomerEmail())
                .email(ticket.getCustomerEmail()) // alias for FE
                .topic(ticket.getTopic())
                .message(ticket.getMessage())
                .status(ticket.getStatus())
                .priority(ticket.getPriority())
                .isRead(ticket.getIsRead())
                .read(ticket.getIsRead()) // alias for FE
                .createdAt(ticket.getCreatedAt())
                .updatedAt(ticket.getUpdatedAt())
                .date(ticket.getCreatedAt()) // alias for FE
                .replies(replyResponses)
                .build();
    }
}
