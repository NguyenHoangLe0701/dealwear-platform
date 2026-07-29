package com.dealwear.product_service.service;

import com.dealwear.product_service.dto.SecondhandItemRequest;
import com.dealwear.product_service.dto.SecondhandItemResponse;
import com.dealwear.product_service.entity.SecondhandItem;
import com.dealwear.product_service.exception.ResourceNotFoundException;
import com.dealwear.product_service.repository.SecondhandItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
public class SecondhandService {

    private final SecondhandItemRepository repository;
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final String ITEM_NOT_FOUND_MSG = "Không tìm thấy mặt hàng secondhand với mã: ";
    private static final java.security.SecureRandom RANDOM = new java.security.SecureRandom();

    @Transactional
    public SecondhandItemResponse submitItem(SecondhandItemRequest request) {
        log.info("Submitting new secondhand consignment item: {}", request.getName());

        String id;
        do {
            id = String.format("SH-%04d", RANDOM.nextInt(9000) + 1000);
        } while (repository.existsById(id));

        String primaryImage = request.getImageUrl();
        String imageUrlsStr = null;
        if (request.getImageUrls() != null && !request.getImageUrls().isEmpty()) {
            imageUrlsStr = String.join("|||", request.getImageUrls());
            if (primaryImage == null || primaryImage.trim().isEmpty()) {
                primaryImage = request.getImageUrls().get(0);
            }
        }

        SecondhandItem item = SecondhandItem.builder()
                .id(id)
                .name(request.getName())
                .sellerName(request.getSellerName())
                .sellerEmail(request.getSellerEmail())
                .sellerTrustScore(85) // Default trust score for new consignors
                .category(request.getCategory())
                .conditionPercent(request.getConditionPercent())
                .price(request.getPrice())
                .originalPrice(request.getOriginalPrice())
                .imageUrl(primaryImage)
                .imageUrls(imageUrlsStr)
                .description(request.getDescription())
                .status("PENDING")
                .createdAt(LocalDateTime.now(ZoneId.systemDefault()))
                .updatedAt(LocalDateTime.now(ZoneId.systemDefault()))
                .build();

        SecondhandItem saved = repository.save(item);
        log.info("Successfully created secondhand item with ID: {}", saved.getId());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<SecondhandItemResponse> getItemsByStatus(String status, Pageable pageable) {
        if (status == null || status.trim().isEmpty() || "ALL".equalsIgnoreCase(status)) {
            return repository.findAll(pageable).map(this::toResponse);
        }
        return repository.findByStatusOrderByCreatedAtDesc(status.toUpperCase(), pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public SecondhandItemResponse getItemById(String id) {
        SecondhandItem item = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(ITEM_NOT_FOUND_MSG + id));
        return toResponse(item);
    }

    @Transactional
    public SecondhandItemResponse approveItem(String id, String adminId) {
        log.info("[ADMIN] Approving secondhand item {} by {}", id, adminId);
        SecondhandItem item = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(ITEM_NOT_FOUND_MSG + id));

        item.setStatus("APPROVED");
        item.setRejectReason(null);
        item.setUpdatedAt(LocalDateTime.now(ZoneId.systemDefault()));
        SecondhandItem updated = repository.save(item);
        return toResponse(updated);
    }

    @Transactional
    public SecondhandItemResponse rejectItem(String id, String reason, String adminId) {
        log.info("[ADMIN] Rejecting secondhand item {} by {}. Reason: {}", id, adminId, reason);
        SecondhandItem item = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(ITEM_NOT_FOUND_MSG + id));

        item.setStatus("REJECTED");
        item.setRejectReason(reason);
        item.setUpdatedAt(LocalDateTime.now(ZoneId.systemDefault()));
        SecondhandItem updated = repository.save(item);
        return toResponse(updated);
    }

    @Transactional(readOnly = true)
    public Map<String, Long> getStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("pending", repository.countByStatus("PENDING"));
        stats.put("approved", repository.countByStatus("APPROVED"));
        stats.put("rejected", repository.countByStatus("REJECTED"));
        stats.put("total", repository.count());
        return stats;
    }

    private SecondhandItemResponse toResponse(SecondhandItem item) {
        String submittedAtStr = item.getCreatedAt() != null ? item.getCreatedAt().format(FORMATTER) : "";
        List<String> imgList;
        if (item.getImageUrls() != null && !item.getImageUrls().trim().isEmpty()) {
            imgList = Arrays.asList(item.getImageUrls().split("\\|\\|\\|"));
        } else if (item.getImageUrl() != null && !item.getImageUrl().trim().isEmpty()) {
            imgList = Collections.singletonList(item.getImageUrl());
        } else {
            imgList = new ArrayList<>();
        }

        return SecondhandItemResponse.builder()
                .id(item.getId())
                .name(item.getName())
                .seller(SecondhandItemResponse.SellerDto.builder()
                        .name(item.getSellerName())
                        .email(item.getSellerEmail())
                        .trustScore(item.getSellerTrustScore() != null ? item.getSellerTrustScore() : 80)
                        .build())
                .category(item.getCategory())
                .condition(item.getConditionPercent())
                .price(item.getPrice())
                .originalPrice(item.getOriginalPrice())
                .imageUrl(item.getImageUrl())
                .imageUrls(imgList)
                .description(item.getDescription())
                .status(item.getStatus())
                .rejectReason(item.getRejectReason())
                .submittedAt(submittedAtStr)
                .build();
    }
}
