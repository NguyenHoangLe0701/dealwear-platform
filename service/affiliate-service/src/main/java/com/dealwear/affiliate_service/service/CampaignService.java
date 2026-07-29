package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.dto.request.CampaignRequest;
import com.dealwear.affiliate_service.dto.response.CampaignResponse;
import com.dealwear.affiliate_service.entity.Campaign;
import com.dealwear.affiliate_service.repository.AffiliateClickLogRepository;
import com.dealwear.affiliate_service.repository.CampaignRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CampaignService {

    private final CampaignRepository campaignRepository;
    private final AffiliateClickLogRepository clickLogRepository;

    private static final String STATUS_ACTIVE = "active";
    private static final String STATUS_PAUSED = "paused";

    @Transactional(readOnly = true)
    public List<CampaignResponse> getAllCampaigns() {
        List<Campaign> campaigns = campaignRepository.findAll();
        
        List<String> campaignIds = campaigns.stream()
                .map(c -> String.valueOf(c.getId()))
                .toList();
                
        Map<String, Map<String, Object>> statsMap = Map.of();
        if (!campaignIds.isEmpty()) {
            List<Map<String, Object>> stats = clickLogRepository.getStatsByCampaignIds(campaignIds);
            statsMap = stats.stream()
                    .collect(Collectors.toMap(
                            s -> String.valueOf(s.get("campaignid")),
                            s -> s,
                            (existing, replacement) -> existing
                    ));
        }

        List<CampaignResponse> responses = new ArrayList<>();
        for (Campaign c : campaigns) {
            String cidStr = String.valueOf(c.getId());
            Map<String, Object> stat = statsMap.get(cidStr);
            responses.add(mapToResponse(c, stat));
        }

        return responses;
    }

    @Transactional
    public CampaignResponse createCampaign(CampaignRequest request) {
        Campaign campaign = Campaign.builder()
                .name(request.getName())
                .platform(request.getPlatform())
                .status(request.getStatus() != null ? request.getStatus() : STATUS_ACTIVE)
                .budget(request.getBudget() != null ? request.getBudget() : BigDecimal.ZERO)
                .spent(BigDecimal.ZERO)
                .targetConversions(request.getTargetConversions() != null ? request.getTargetConversions() : 0)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .description(request.getDescription())
                .linkedProducts(request.getLinkedProducts() != null ? request.getLinkedProducts() : new ArrayList<>())
                .build();

        Campaign saved = campaignRepository.save(campaign);
        return mapToResponse(saved, null);
    }

    @Transactional
    public CampaignResponse updateCampaign(Long id, CampaignRequest request) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Campaign not found"));

        campaign.setName(request.getName());
        campaign.setPlatform(request.getPlatform());
        campaign.setStatus(request.getStatus());
        campaign.setBudget(request.getBudget());
        campaign.setTargetConversions(request.getTargetConversions());
        campaign.setStartDate(request.getStartDate());
        campaign.setEndDate(request.getEndDate());
        campaign.setDescription(request.getDescription());
        if (request.getLinkedProducts() != null) {
            campaign.getLinkedProducts().clear();
            campaign.getLinkedProducts().addAll(request.getLinkedProducts());
        }

        Campaign saved = campaignRepository.save(campaign);
        return mapToResponse(saved, null);
    }

    @Transactional
    public CampaignResponse toggleStatus(Long id) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Campaign not found"));
        
        if (STATUS_ACTIVE.equalsIgnoreCase(campaign.getStatus())) {
            campaign.setStatus(STATUS_PAUSED);
        } else if (STATUS_PAUSED.equalsIgnoreCase(campaign.getStatus())) {
            campaign.setStatus(STATUS_ACTIVE);
        }
        Campaign saved = campaignRepository.save(campaign);
        return mapToResponse(saved, null);
    }

    @Transactional
    public void deleteCampaign(Long id) {
        campaignRepository.deleteById(id);
    }

    private CampaignResponse mapToResponse(Campaign c, Map<String, Object> stat) {
        CampaignResponse res = new CampaignResponse();
        res.setId(c.getId());
        res.setName(c.getName());
        res.setPlatform(c.getPlatform());
        res.setStatus(c.getStatus());
        res.setBudget(c.getBudget());
        res.setSpent(c.getSpent());
        res.setTargetConversions(c.getTargetConversions());
        res.setStartDate(c.getStartDate());
        res.setEndDate(c.getEndDate());
        res.setDescription(c.getDescription());
        res.setCreatedAt(c.getCreatedAt());
        res.setUpdatedAt(c.getUpdatedAt());
        res.setLinkedProducts(c.getLinkedProducts());

        long clicks = 0;
        long conversions = 0;
        BigDecimal revenue = BigDecimal.ZERO;
        BigDecimal commission = BigDecimal.ZERO;

        if (stat != null) {
            clicks = stat.get("clicks") != null ? ((Number) stat.get("clicks")).longValue() : 0;
            conversions = stat.get("conversions") != null ? ((Number) stat.get("conversions")).longValue() : 0;
            revenue = stat.get("revenue") != null ? new BigDecimal(stat.get("revenue").toString()) : BigDecimal.ZERO;
            commission = stat.get("commission") != null ? new BigDecimal(stat.get("commission").toString()) : BigDecimal.ZERO;
        }

        res.setClicks(clicks);
        res.setConversions(conversions);
        res.setRevenue(revenue);
        res.setCommission(commission);

        if (clicks > 0) {
            BigDecimal cr = new BigDecimal(conversions).multiply(new BigDecimal("100")).divide(new BigDecimal(clicks), 1, RoundingMode.HALF_UP);
            res.setConversionRate(cr.toString());
        } else {
            res.setConversionRate("0.0");
        }

        return res;
    }
}
