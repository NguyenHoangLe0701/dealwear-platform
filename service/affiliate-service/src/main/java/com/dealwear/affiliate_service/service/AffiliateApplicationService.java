package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.dto.AffiliateApplicationDto;
import com.dealwear.affiliate_service.dto.AffiliateApplicationRequest;
import com.dealwear.affiliate_service.entity.AffiliateApplication;
import com.dealwear.affiliate_service.mapper.AffiliateApplicationMapper;
import com.dealwear.affiliate_service.repository.AffiliateApplicationRepository;
import com.dealwear.common_lib.dto.PageResponse;
import com.dealwear.common_lib.exception.AppException;
import com.dealwear.affiliate_service.exception.AffiliateErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;


@Service
@RequiredArgsConstructor
@Slf4j
public class AffiliateApplicationService {

    private final AffiliateApplicationRepository applicationRepository;
    private final AffiliateApplicationMapper applicationMapper;
    private final RestTemplate restTemplate;

    @Value("${internal.token:dealwear-internal-default-secret-key-2026}")
    private String internalToken;

    private static final String AUTH_SERVICE_URL = "http://auth-service:8082/api/v1/auth/admin/users";
    private static final String STATUS_PENDING = "PENDING";
    private static final String STATUS_APPROVED = "APPROVED";
    private static final String STATUS_REJECTED = "REJECTED";

    @Transactional
    public AffiliateApplicationDto apply(Long userId, String email, AffiliateApplicationRequest request) {
        Optional<AffiliateApplication> existing = applicationRepository.findByUserId(userId);
        if (existing.isPresent()) {
            if (STATUS_PENDING.equals(existing.get().getStatus())) {
                throw new AppException(AffiliateErrorCode.APPLICATION_INVALID_STATE, "Bạn đã gửi đơn đăng ký và đang chờ duyệt.");
            }
            if (STATUS_APPROVED.equals(existing.get().getStatus())) {
                throw new AppException(AffiliateErrorCode.APPLICATION_INVALID_STATE, "Bạn đã là đối tác Affiliate.");
            }
            // If REJECTED, allow re-apply by updating existing
            AffiliateApplication app = existing.get();
            app.setSocialLinks(request.getSocialLinks());
            app.setDescription(request.getDescription());
            app.setStatus(STATUS_PENDING);
            app.setReviewerId(null);
            return applicationMapper.toDto(applicationRepository.save(app));
        }

        AffiliateApplication newApp = AffiliateApplication.builder()
                .userId(userId)
                .email(email)
                .socialLinks(request.getSocialLinks())
                .description(request.getDescription())
                .status(STATUS_PENDING)
                .build();
        return applicationMapper.toDto(applicationRepository.save(newApp));
    }

    public AffiliateApplicationDto getMyApplication(Long userId) {
        return applicationRepository.findByUserId(userId)
                .map(applicationMapper::toDto)
                .orElse(null);
    }

    public PageResponse<AffiliateApplicationDto> getApplications(String status, Pageable pageable) {
        Page<AffiliateApplication> page;
        if (status != null && !status.isEmpty()) {
            page = applicationRepository.findByStatus(status.toUpperCase(), pageable);
        } else {
            page = applicationRepository.findAll(pageable);
        }

        List<AffiliateApplicationDto> dtos = page.getContent().stream()
                .map(applicationMapper::toDto)
                .toList();

        return PageResponse.success(dtos, page.getTotalElements(), page.getTotalPages(), page.getNumber(), page.getSize());
    }

    @Transactional
    public AffiliateApplicationDto approve(Long id, Long adminId) {
        AffiliateApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new AppException(AffiliateErrorCode.APPLICATION_NOT_FOUND, "Không tìm thấy đơn đăng ký"));
        
        if (!STATUS_PENDING.equals(app.getStatus())) {
            throw new AppException(AffiliateErrorCode.APPLICATION_INVALID_STATE, "Đơn đăng ký không ở trạng thái chờ duyệt");
        }

        // Call auth-service to update role to ROLE_AFFILIATE
        updateUserRoleInAuthService(app.getEmail(), "affiliate");

        app.setStatus(STATUS_APPROVED);
        app.setReviewerId(adminId);
        return applicationMapper.toDto(applicationRepository.save(app));
    }

    @Transactional
    public AffiliateApplicationDto reject(Long id, Long adminId) {
        AffiliateApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new AppException(AffiliateErrorCode.APPLICATION_NOT_FOUND, "Không tìm thấy đơn đăng ký"));
        
        if (!STATUS_PENDING.equals(app.getStatus())) {
            throw new AppException(AffiliateErrorCode.APPLICATION_INVALID_STATE, "Đơn đăng ký không ở trạng thái chờ duyệt");
        }

        app.setStatus(STATUS_REJECTED);
        app.setReviewerId(adminId);
        return applicationMapper.toDto(applicationRepository.save(app));
    }

    private void updateUserRoleInAuthService(String email, String role) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("X-Internal-Token", internalToken);
            headers.set("Content-Type", "application/json");

            Map<String, String> body = new HashMap<>();
            body.put("email", email);
            body.put("role", role);

            HttpEntity<Map<String, String>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    AUTH_SERVICE_URL,
                    HttpMethod.POST,
                    requestEntity,
                    String.class
            );

            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new AppException(AffiliateErrorCode.INVALID_CAMPAIGN_DATA, "Failed to update user role");
            }
        } catch (Exception e) {
            log.error("Error calling auth-service to update role for {}: {}", email, e.getMessage());
            throw new AppException(AffiliateErrorCode.INVALID_CAMPAIGN_DATA, "Lỗi khi cập nhật vai trò người dùng: " + e.getMessage());
        }
    }
}
