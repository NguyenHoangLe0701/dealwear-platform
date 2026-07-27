package com.dealwear.auth_service.mapper;

import com.dealwear.auth_service.dto.UserDto;
import com.dealwear.auth_service.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "id", source = "id", qualifiedByName = "longToString")
    UserDto toDto(User user);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "mfaEnabled", ignore = true)
    @Mapping(target = "mfaType", ignore = true)
    @Mapping(target = "mfaSecret", ignore = true)
    User toEntity(UserDto userDto);

    @Named("longToString")
    default String longToString(Long id) {
        return id != null ? id.toString() : null;
    }
}
