package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.SupportTicketResponse;
import com.dealwear.product_service.dto.TicketReplyRequest;
import com.dealwear.product_service.service.SupportTicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping({"/v1/products/admin/support", "/v1/admin/support"})
@RequiredArgsConstructor
public class AdminSupportController {

    private final SupportTicketService supportTicketService;

    @GetMapping("/tickets")
    public ResponseEntity<Page<SupportTicketResponse>> getTickets(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Boolean isRead,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("[ADMIN] GET /v1/admin/support/tickets?status={}&isRead={}&search={}", status, isRead, search);
        return ResponseEntity.ok(supportTicketService.getTickets(status, isRead, search, pageable));
    }

    @GetMapping("/tickets/{id}")
    public ResponseEntity<SupportTicketResponse> getTicketById(@PathVariable String id) {
        log.info("[ADMIN] GET /v1/admin/support/tickets/{}", id);
        return ResponseEntity.ok(supportTicketService.getTicketById(id));
    }

    @PutMapping("/tickets/{id}/status")
    public ResponseEntity<SupportTicketResponse> updateStatusParam(
            @PathVariable String id,
            @RequestParam String status) {
        log.info("[ADMIN] PUT /v1/admin/support/tickets/{}/status?status={}", id, status);
        return ResponseEntity.ok(supportTicketService.updateStatus(id, status));
    }

    @PutMapping("/tickets/{id}/status/{status}")
    public ResponseEntity<SupportTicketResponse> updateStatusPath(
            @PathVariable String id,
            @PathVariable String status) {
        log.info("[ADMIN] PUT /v1/admin/support/tickets/{}/status/{}", id, status);
        return ResponseEntity.ok(supportTicketService.updateStatus(id, status));
    }

    @PutMapping("/tickets/{id}/read")
    public ResponseEntity<SupportTicketResponse> markAsRead(
            @PathVariable String id,
            @RequestParam(required = false, defaultValue = "true") Boolean isRead) {
        log.info("[ADMIN] PUT /v1/admin/support/tickets/{}/read?isRead={}", id, isRead);
        return ResponseEntity.ok(supportTicketService.markAsRead(id, isRead));
    }

    @PutMapping("/tickets/read-all")
    public ResponseEntity<Void> markAllAsRead() {
        log.info("[ADMIN] PUT /v1/admin/support/tickets/read-all");
        supportTicketService.markAllAsRead();
        return ResponseEntity.ok().build();
    }

    @PostMapping("/tickets/{id}/reply")
    public ResponseEntity<SupportTicketResponse> replyToTicket(
            @PathVariable String id,
            @Valid @RequestBody TicketReplyRequest request,
            @RequestHeader(value = "X-User-Name", required = false, defaultValue = "DealWear Support Team") String adminName) {
        log.info("[ADMIN] POST /v1/admin/support/tickets/{}/reply by {}", id, adminName);
        return ResponseEntity.ok(supportTicketService.replyToTicket(id, request, adminName));
    }

    @DeleteMapping("/tickets/{id}")
    public ResponseEntity<Void> deleteTicket(@PathVariable String id) {
        log.info("[ADMIN] DELETE /v1/admin/support/tickets/{}", id);
        supportTicketService.deleteTicket(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/tickets/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        log.info("[ADMIN] GET /v1/admin/support/tickets/stats");
        return ResponseEntity.ok(supportTicketService.getStats());
    }
}
