package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.SecondhandItemRequest;
import com.dealwear.product_service.dto.SecondhandItemResponse;
import com.dealwear.product_service.service.SecondhandService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping({"/v1/products/secondhand", "/v1/secondhand"})
@RequiredArgsConstructor
public class PublicSecondhandController {

    private final SecondhandService secondhandService;

    @GetMapping("/list")
    public ResponseEntity<Page<SecondhandItemResponse>> getApprovedItems(
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("[PUBLIC] GET /v1/products/secondhand/list");
        return ResponseEntity.ok(secondhandService.getItemsByStatus("APPROVED", pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SecondhandItemResponse> getItemById(@PathVariable String id) {
        log.info("[PUBLIC] GET /v1/products/secondhand/{}", id);
        return ResponseEntity.ok(secondhandService.getItemById(id));
    }

    @PostMapping("/submit")
    public ResponseEntity<SecondhandItemResponse> submitConsignmentItem(
            @Valid @RequestBody SecondhandItemRequest request) {
        log.info("[PUBLIC] POST /v1/products/secondhand/submit - {}", request.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(secondhandService.submitItem(request));
    }
}
