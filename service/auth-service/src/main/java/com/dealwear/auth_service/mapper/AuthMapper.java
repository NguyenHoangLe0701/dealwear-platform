package com.dealwear.auth_service.mapper;

import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AuthMapper {
    @Mapping(target = "createdAt", expression = "java(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)")
    AuthResponse.UserDto toUserDto(User user);
}
