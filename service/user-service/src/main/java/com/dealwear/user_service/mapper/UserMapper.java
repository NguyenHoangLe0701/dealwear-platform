package com.dealwear.user_service.mapper;

import com.dealwear.user_service.dto.UserDto;
import com.dealwear.user_service.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "id", source = "id", qualifiedByName = "longToString")
    UserDto toDto(User user);

    @Mapping(target = "id", ignore = true)
    User toEntity(UserDto userDto);

    @Named("longToString")
    default String longToString(Long id) {
        return id != null ? id.toString() : null;
    }
}
