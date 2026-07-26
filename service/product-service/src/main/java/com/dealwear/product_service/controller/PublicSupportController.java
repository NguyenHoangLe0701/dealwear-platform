package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.SupportTicketRequest;
import com.dealwear.product_service.dto.SupportTicketResponse;
import com.dealwear.product_service.service.SupportTicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping({"/v1/products/support", "/v1/support"})
@RequiredArgsConstructor
public class PublicSupportController {

    private final SupportTicketService supportTicketService;

    @PostMapping("/tickets")
    public ResponseEntity<SupportTicketResponse> submitTicket(@Valid @RequestBody SupportTicketRequest request) {
        log.info("[PUBLIC] POST /v1/products/support/tickets - from: {}", request.getCustomerName());
        return ResponseEntity.status(HttpStatus.CREATED).body(supportTicketService.submitTicket(request));
    }

    @GetMapping("/tickets/track")
    public ResponseEntity<SupportTicketResponse> trackTicket(
            @RequestParam String code,
            @RequestParam String email) {
        log.info("[PUBLIC] GET /v1/products/support/tickets/track?code={}&email={}", code, email);
        return ResponseEntity.ok(supportTicketService.trackTicket(code, email));
    }
}
