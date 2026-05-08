package com.dealwear.ai_service.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * ChatController — AI Shopping Assistant chatbot
 *
 * TODO Sprint 2:
 *  - POST /ai/chat/message → gửi tin nhắn và nhận phản hồi từ AI
 *  - GET  /ai/chat/history → lấy lịch sử chat theo sessionId
 */
@RestController
@RequestMapping("/api/ai/chat")
@RequiredArgsConstructor
public class ChatController {

    // TODO: inject ChatService, LlmGatewayService

    @PostMapping("/message")
    public ResponseEntity<String> sendMessage(@RequestBody(required = false) Object request) {
        return ResponseEntity.ok("TODO: AI chat assistant coming soon");
    }
}
