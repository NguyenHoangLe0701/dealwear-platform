package com.dealwear.affiliate_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.cache.annotation.Cacheable;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardAnalyticsService {

    private static final String KEY_LABEL = "label";
    private static final String KEY_VALUE = "value";
    private static final String KEY_FORMAT = "format";

    private final JdbcTemplate jdbcTemplate;

    @Cacheable(value = "dashboardAnalytics", key = "'admin_overview'")
    public Map<String, Object> getDashboardData() {
        Map<String, Object> response = new HashMap<>();
        try {
            response.put("statsCards", getStatsCards());
            response.put("revenueChartData", getRevenueChartData());
            response.put("commissionDistribution", getCommissionDistribution());
            response.put("topProducts", getTopProducts());
        } catch (Exception e) {
            log.error("Lỗi khi aggregate dữ liệu Dashboard: ", e);
            response.put("error", "Không thể lấy dữ liệu phân tích: " + e.getMessage());
        }
        return response;
    }

    private List<Map<String, Object>> getStatsCards() {
        // Query Total Clicks
        Integer totalClicks = jdbcTemplate.queryForObject(
                "SELECT COUNT(id) FROM affiliate_schema.affiliate_click_logs", Integer.class);
        if (totalClicks == null) totalClicks = 0;

        // Query Commission
        BigDecimal commission = BigDecimal.ZERO;
        try {
            Map<String, Object> revComm = jdbcTemplate.queryForMap(
                    "SELECT COALESCE(SUM(order_value), 0) as totalRevenue, COALESCE(SUM(commission), 0) as totalCommission " +
                    "FROM affiliate_schema.affiliate_orders WHERE status IN ('paid', 'completed')"
            );
            commission = new BigDecimal(revComm.get("totalcommission").toString());
        } catch (Exception e) {
            log.warn("Không có dữ liệu đơn hàng (orders) để tính toán doanh thu.");
        }

        // Tính EPC (Earnings Per Click)
        BigDecimal epc = BigDecimal.ZERO;
        if (totalClicks > 0) {
            epc = commission.divide(new BigDecimal(totalClicks), 2, RoundingMode.HALF_UP);
        }

        // Tính Tỉ lệ chuyển đổi (Conversion Rate) - Tính theo đơn hàng thành công / Tổng Clicks
        Integer totalOrders = 0;
        try {
            totalOrders = jdbcTemplate.queryForObject(
                    "SELECT COUNT(id) FROM affiliate_schema.affiliate_orders WHERE status IN ('paid', 'completed')", Integer.class);
        } catch (Exception e) {}
        
        double conversionRate = 0.0;
        if (totalClicks > 0 && totalOrders != null) {
            conversionRate = (totalOrders.doubleValue() / totalClicks.doubleValue()) * 100.0;
        }

        return List.of(
                Map.of("id", "clicks", KEY_LABEL, "Tổng lượt Click (Traffic)", KEY_VALUE, totalClicks, KEY_FORMAT, "number"),
                Map.of("id", "commission", KEY_LABEL, "Hoa hồng ước tính (VND)", KEY_VALUE, commission, KEY_FORMAT, "currency"),
                Map.of("id", "epc", KEY_LABEL, "EPC (Thu nhập/Click)", KEY_VALUE, epc, KEY_FORMAT, "currency"),
                Map.of("id", "conversion", KEY_LABEL, "Tỉ lệ chuyển đổi", KEY_VALUE, String.format("%.2f", conversionRate), KEY_FORMAT, "percent")
        );
    }

    private List<Map<String, Object>> getRevenueChartData() {
        String sql = "SELECT TO_CHAR(created_at, 'MM') as month, " +
                "COALESCE(SUM(order_value), 0) as revenue, " +
                "COALESCE(SUM(commission), 0) as commission " +
                "FROM affiliate_schema.affiliate_orders " +
                "WHERE status IN ('paid', 'completed') " +
                "GROUP BY TO_CHAR(created_at, 'MM') " +
                "ORDER BY month ASC";
        return jdbcTemplate.queryForList(sql);
    }

    private List<Map<String, Object>> getCommissionDistribution() {
        String sql = "SELECT p.category as name, COALESCE(SUM(o.commission), 0) as value " +
                "FROM affiliate_schema.affiliate_orders o " +
                "JOIN affiliate_schema.affiliate_products p ON o.product_id = p.id " +
                "WHERE o.status IN ('paid', 'completed') " +
                "GROUP BY p.category";
        return jdbcTemplate.queryForList(sql);
    }

    private List<Map<String, Object>> getTopProducts() {
        String sql = "SELECT p.id, p.name, p.category, p.click_count as clicks, " +
                "COALESCE(SUM(o.order_value), 0) as revenue, " +
                "COALESCE(SUM(o.commission), 0) as commission " +
                "FROM affiliate_schema.affiliate_products p " +
                "LEFT JOIN affiliate_schema.affiliate_orders o ON p.id = o.product_id AND o.status IN ('paid', 'completed') " +
                "GROUP BY p.id, p.name, p.category, p.click_count " +
                "ORDER BY commission DESC LIMIT 5";
        return jdbcTemplate.queryForList(sql);
    }
}
