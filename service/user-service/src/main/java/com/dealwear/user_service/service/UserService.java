package com.dealwear.user_service.service;

import com.dealwear.common.config.RedisConfig;
import com.dealwear.common_lib.dto.PageResponse;
import com.dealwear.common_lib.exception.AppException;
import com.dealwear.user_service.exception.UserErrorCode;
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

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Cacheable(value = RedisConfig.CACHE_USER, 
               key = "'list:' + #role + ':' + #status + ':' + #pageable.pageNumber")
    public PageResponse<UserDto> getUsers(String role, String status, Pageable pageable) {
        Specification<User> spec = Specification.where(null);
        
        if (role != null && !role.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("role"), role));
        }
        
        if (status != null && !status.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(cb.upper(root.get("status")), status.toUpperCase()));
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
        // Loại bỏ chính mình ra khỏi danh sách xóa hàng loạt
        List<Long> safeIds = ids.stream()
                .filter(id -> !id.equals(currentUserId))
                .toList();
        
        if (!safeIds.isEmpty()) {
            userRepository.deleteAllByIdIn(safeIds);
        }
    }

    @Transactional
    @CacheEvict(value = RedisConfig.CACHE_USER, key = "#id")
    public void deleteUser(Long id, Long currentUserId) {
        if (id.equals(currentUserId)) {
            throw new AppException(UserErrorCode.CANNOT_DELETE_SELF, "Bạn không thể tự xóa chính mình khi đang đăng nhập");
        }
        userRepository.deleteById(id);
    }
}

