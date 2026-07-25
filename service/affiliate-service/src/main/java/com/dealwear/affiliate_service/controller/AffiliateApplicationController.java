package com.dealwear.affiliate_service.controller;

import com.dealwear.affiliate_service.dto.AffiliateApplicationDto;
import com.dealwear.affiliate_service.dto.AffiliateApplicationRequest;
import com.dealwear.affiliate_service.service.AffiliateApplicationService;
import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.common_lib.dto.PageResponse;
import com.dealwear.common_lib.exception.AppException;
import com.dealwear.affiliate_service.exception.AffiliateErrorCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/v1/affiliates/applications")
@RequiredArgsConstructor
public class AffiliateApplicationController {

    private final AffiliateApplicationService applicationService;

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof Map) {
            Map<String, Object> principal = (Map<String, Object>) authentication.getPrincipal();
            if (principal.containsKey("id")) {
                return Long.valueOf(principal.get("id").toString());
            }
        }
        throw new AppException(AffiliateErrorCode.UNAUTHORIZED, "Không lấy được thông tin người dùng");
    }

    private String getCurrentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getName() != null) {
            return authentication.getName();
        }
        throw new AppException(AffiliateErrorCode.UNAUTHORIZED, "Không lấy được thông tin email");
    }

    @PostMapping
    public ApiResponse<AffiliateApplicationDto> apply(@Valid @RequestBody AffiliateApplicationRequest request) {
        Long userId = getCurrentUserId();
        String email = getCurrentUserEmail();
        return ApiResponse.success(applicationService.apply(userId, email, request));
    }

    @GetMapping("/me")
    public ApiResponse<AffiliateApplicationDto> getMyApplication() {
        Long userId = getCurrentUserId();
        return ApiResponse.success(applicationService.getMyApplication(userId));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public PageResponse<AffiliateApplicationDto> getApplications(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return applicationService.getApplications(status, pageable);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<AffiliateApplicationDto> approve(@PathVariable Long id) {
        Long adminId = getCurrentUserId();
        return ApiResponse.success(applicationService.approve(id, adminId));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<AffiliateApplicationDto> reject(@PathVariable Long id) {
        Long adminId = getCurrentUserId();
        return ApiResponse.success(applicationService.reject(id, adminId));
    }
}
