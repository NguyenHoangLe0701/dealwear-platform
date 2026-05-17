package com.dealwear.user_service.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.common_lib.dto.PageResponse;
import com.dealwear.user_service.dto.UserDto;
import com.dealwear.user_service.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/users")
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
}

