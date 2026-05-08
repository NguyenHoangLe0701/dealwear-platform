package com.dealwear.user_service.service;

import com.dealwear.common.config.RedisConfig;
import com.dealwear.common_lib.dto.PageResponse;
import com.dealwear.user_service.dto.UserDto;
import com.dealwear.user_service.entity.User;
import com.dealwear.user_service.mapper.UserMapper;
import com.dealwear.user_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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

    public PageResponse<UserDto> getUsers(Pageable pageable) {
        Page<User> userPage = userRepository.findAll(pageable);
        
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
    public void deleteUsers(List<Long> ids) {
        userRepository.deleteAllByIdIn(ids);
    }

    @Transactional
    @CacheEvict(value = RedisConfig.CACHE_USER, key = "#id")
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
}
