package com.dealwear.auth_service.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.common_lib.dto.PageResponse;
import com.dealwear.auth_service.dto.UserDto;
import com.dealwear.auth_service.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;


import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import io.hypersistence.tsid.TSID;

@RestController
@RequestMapping("/v1/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {


    private final UserService userService;

    @GetMapping
    public PageResponse<UserDto> getUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return userService.getUsers(role, status, pageable);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteUser(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) String xUserId) {
        log.info(">>> [USER-SERVICE] Request to delete user id: {}, by admin id: {}", id, xUserId);
        Long currentUserId = xUserId != null ? Long.parseLong(xUserId) : -1L;
        userService.deleteUser(id, currentUserId);
        return ApiResponse.success(null);
    }


    @DeleteMapping
    public ApiResponse<Void> deleteUsers(
            @RequestBody List<Long> ids,
            @RequestHeader(value = "X-User-Id", required = false) String xUserId) {
        Long currentUserId = xUserId != null ? Long.parseLong(xUserId) : -1L;
        userService.deleteUsers(ids, currentUserId);
        return ApiResponse.success(null);
    }

    @GetMapping("/profile")
    public ApiResponse<UserDto> getMyProfile(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            throw new com.dealwear.common_lib.exception.AppException(com.dealwear.common_lib.exception.CommonErrorCode.UNAUTHENTICATED);
        }
        // Hàm này gọi userService.getUserById, sẽ tự động dùng Redis Cache
        return ApiResponse.success(userService.getUserById(userId));
    }

    @PutMapping("/{id}/status")
    public ApiResponse<UserDto> updateUserStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestHeader(value = "X-User-Id", required = false) String xUserId) {
        log.info(">>> [USER-SERVICE] Request to update status for user id: {} to: {}, by admin id: {}", id, status, xUserId);
        UserDto updatedUser = userService.updateUserStatus(id, status);
        return ApiResponse.success(updatedUser);
    }

    @PutMapping("/{id}/restore")
    public ApiResponse<UserDto> restoreUser(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) String xUserId) {
        log.info(">>> [USER-SERVICE] Request to restore user id: {}, by admin id: {}", id, xUserId);
        UserDto updatedUser = userService.restoreUser(id);
        return ApiResponse.success(updatedUser);
    }

    @PostMapping("/ping")
    public ApiResponse<Void> pingUser(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId != null) {
            userService.updateLastActiveAt(userId);
        }
        return ApiResponse.success(null);
    }

    private static final java.util.Set<String> ALLOWED_AVATAR_EXTENSIONS = java.util.Set.of(".jpg", ".jpeg", ".png", ".webp", ".gif");
    private static final long MAX_AVATAR_SIZE = 5L * 1024 * 1024; // 5MB

    @PostMapping("/upload-avatar")
    public ApiResponse<String> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            throw new com.dealwear.common_lib.exception.AppException(com.dealwear.common_lib.exception.CommonErrorCode.UNAUTHENTICATED);
        }
        if (file.isEmpty()) {
            throw new com.dealwear.common_lib.exception.AppException(com.dealwear.common_lib.exception.CommonErrorCode.BAD_REQUEST);
        }

        // Kiểm tra kích thước tệp phía backend (không tin tưởng frontend)
        if (file.getSize() > MAX_AVATAR_SIZE) {
            throw new com.dealwear.common_lib.exception.AppException(
                    com.dealwear.common_lib.exception.CommonErrorCode.BAD_REQUEST, "Tệp ảnh vượt quá giới hạn 5MB");
        }

        // Kiểm tra loại MIME — chỉ chấp nhận ảnh
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new com.dealwear.common_lib.exception.AppException(
                    com.dealwear.common_lib.exception.CommonErrorCode.BAD_REQUEST, "Tệp không phải định dạng ảnh hợp lệ");
        }

        // Kiểm tra phần mở rộng — whitelist nghiêm ngặt
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase();
        }
        if (!ALLOWED_AVATAR_EXTENSIONS.contains(extension)) {
            throw new com.dealwear.common_lib.exception.AppException(
                    com.dealwear.common_lib.exception.CommonErrorCode.BAD_REQUEST, "Chỉ hỗ trợ tệp ảnh: JPG, PNG, WEBP, GIF");
        }

        try {
            // Lấy thư mục gốc của project (nơi chạy lệnh mvn)
            String userDir = System.getProperty("user.dir");
            Path uploadDir = Paths.get(userDir, "uploads", "avatars");
            
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }

            // Đặt tên file theo ID người dùng để ghi đè (ví dụ: avatar_1.png), giúp tiết kiệm dung lượng ổ cứng
            String filename = "avatar_" + userId + extension;
            Path filePath = uploadDir.resolve(filename);
            
            file.transferTo(filePath.toFile());

            // Thêm query parameter t (timestamp) vào URL để báo cho trình duyệt biết đây là ảnh mới và không dùng cache cũ
            String fileUrl = "/api/v1/users/public/avatars/" + filename + "?t=" + System.currentTimeMillis();
            return ApiResponse.success(fileUrl);
        } catch (IOException e) {
            log.error("Tải ảnh đại diện thất bại", e);
            throw new com.dealwear.common_lib.exception.AppException(com.dealwear.common_lib.exception.CommonErrorCode.INTERNAL_SERVER_ERROR);
        }
    }
}

