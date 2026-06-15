package com.dealwear.user_service.service;

import com.dealwear.common.config.RedisConfig;
import com.dealwear.common_lib.dto.PageResponse;
import com.dealwear.common_lib.exception.AppException;
import com.dealwear.common_lib.exception.UserErrorCode;
import com.dealwear.user_service.dto.UserDto;
import com.dealwear.user_service.entity.User;
import com.dealwear.user_service.mapper.UserMapper;
import com.dealwear.user_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;

import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public PageResponse<UserDto> getUsers(String role, String status, Pageable pageable) {
        Specification<User> spec = Specification.where(null);
        
        if (role != null && !role.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("role"), role));
        }
        
        if (status != null && !status.isBlank()) {
            String upperStatus = status.toUpperCase();
            if ("ONLINE".equals(upperStatus)) {
                java.time.LocalDateTime twoMinsAgo = java.time.LocalDateTime.now().minusMinutes(2);
                spec = spec.and((root, query, cb) -> cb.greaterThan(root.get("lastActiveAt"), twoMinsAgo));
            } else if ("OFFLINE".equals(upperStatus)) {
                java.time.LocalDateTime twoMinsAgo = java.time.LocalDateTime.now().minusMinutes(2);
                spec = spec.and((root, query, cb) -> cb.or(
                    cb.isNull(root.get("lastActiveAt")),
                    cb.lessThanOrEqualTo(root.get("lastActiveAt"), twoMinsAgo)
                ));
                spec = spec.and((root, query, cb) -> cb.notEqual(cb.upper(root.get("status")), "DELETED"));
                spec = spec.and((root, query, cb) -> cb.notEqual(cb.upper(root.get("status")), "SUSPENDED"));
            } else {
                spec = spec.and((root, query, cb) -> cb.equal(cb.upper(root.get("status")), upperStatus));
            }
        }

        Page<User> userPage = userRepository.findAll(spec, pageable);
        
        List<UserDto> dtoList = userPage.getContent().stream()
                .map(userMapper::toDto)
                .toList();

        return PageResponse.success(
                dtoList,
                userPage.getTotalElements(),
                userPage.getTotalPages(),
                userPage.getNumber(),
                userPage.getSize()
        );
    }

    @Cacheable(value = RedisConfig.CACHE_USER, key = "#id")
    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        return userMapper.toDto(user);
    }

    @Transactional
    @CacheEvict(value = RedisConfig.CACHE_USER, allEntries = true)
    public void deleteUsers(List<Long> ids, Long currentUserId) {
        List<Long> safeIds = ids.stream()
                .filter(id -> !id.equals(currentUserId))
                .toList();
        
        if (!safeIds.isEmpty()) {
            List<User> users = userRepository.findAllById(safeIds);
            for (User user : users) {
                user.setStatus("DELETED");
                user.setDeletedAt(java.time.LocalDateTime.now());
            }
            userRepository.saveAll(users);
        }
    }

    @Transactional
    @CacheEvict(value = RedisConfig.CACHE_USER, key = "#id")
    public void deleteUser(Long id, Long currentUserId) {
        if (id.equals(currentUserId)) {
            throw new AppException(UserErrorCode.CANNOT_DELETE_SELF, "Bạn không thể tự xóa chính mình khi đang đăng nhập");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        user.setStatus("DELETED");
        user.setDeletedAt(java.time.LocalDateTime.now());
        userRepository.save(user);
    }
    
    @Transactional
    @CacheEvict(value = RedisConfig.CACHE_USER, allEntries = true)
    public UserDto restoreUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        user.setStatus("ACTIVE");
        user.setDeletedAt(null);
        return userMapper.toDto(userRepository.save(user));
    }
    
    @Transactional
    public void updateLastActiveAt(Long id) {
        userRepository.updateLastActiveAtDirectly(id, java.time.LocalDateTime.now());
    }

    @Transactional
    @CacheEvict(value = RedisConfig.CACHE_USER, allEntries = true)
    public UserDto updateUserStatus(Long id, String status) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        
        String oldStatus = user.getStatus();
        user.setStatus(status.toUpperCase());
        User savedUser = userRepository.save(user);

        // Phát sự kiện lên Kafka nếu trạng thái thay đổi sang BANNED
        if ("BANNED".equalsIgnoreCase(status) && !"BANNED".equalsIgnoreCase(oldStatus)) {
            com.dealwear.common_lib.event.UserEvent event = com.dealwear.common_lib.event.UserEvent.builder()
                    .userId(user.getId())
                    .email(user.getEmail())
                    .status("BANNED")
                    .source("user-service")
                    .build();
            try {
                kafkaTemplate.send("user-events", user.getId().toString(), event);
                log.info(">>> [KAFKA] Sent UserEvent to user-events topic for banned user ID: {}", user.getId());
            } catch (Exception e) {
                log.error(">>> [KAFKA-ERROR] Failed to send UserEvent to user-events topic: {}", e.getMessage());
            }
        }

        return userMapper.toDto(savedUser);
    }
}

