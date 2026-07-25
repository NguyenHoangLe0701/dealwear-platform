package com.dealwear.affiliate_service.mapper;

import com.dealwear.affiliate_service.dto.AffiliateApplicationDto;
import com.dealwear.affiliate_service.entity.AffiliateApplication;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AffiliateApplicationMapper {
    AffiliateApplicationDto toDto(AffiliateApplication entity);
}
