package com.dealwear.user_service.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.common_lib.dto.PageResponse;
import com.dealwear.user_service.dto.UserDto;
import com.dealwear.user_service.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public PageResponse<UserDto> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return userService.getUsers(pageable);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ApiResponse.success(null);
    }

    @DeleteMapping
    public ApiResponse<Void> deleteUsers(@RequestBody List<Long> ids) {
        userService.deleteUsers(ids);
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
}
