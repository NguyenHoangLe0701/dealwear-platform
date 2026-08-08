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
    private static final String FORMAT_CURRENCY = "currency";
    private static final String KEY_REVENUE = "revenue";
    private static final String KEY_COMMISSION = "commission";

    private final JdbcTemplate jdbcTemplate;

    public Map<String, Object> getDashboardData(Integer days, String startDate, String endDate) {
        Map<String, Object> response = new HashMap<>();
        try {
            response.put("statsCards", getStatsCards(days, startDate, endDate));
            response.put("revenueChartData", getRevenueChartData(days, startDate, endDate));
            response.put("commissionDistribution", getCommissionDistribution());
            response.put("topProducts", getTopProducts());
            response.put("recentClicks", getRecentClicks());
            response.put("referrerSources", getReferrerSources());
        } catch (Exception e) {
            log.error("Lỗi khi aggregate dữ liệu Dashboard: ", e);
            response.put("error", "Không thể lấy dữ liệu phân tích: " + e.getMessage());
        }
        return response;
    }

    public Map<String, Object> getDashboardData(Integer days) {
        return getDashboardData(days, null, null);
    }

    public Map<String, Object> getDashboardData() {
        return getDashboardData(30, null, null);
    }

    private List<Map<String, Object>> getStatsCards(Integer days, String startDate, String endDate) {
        boolean hasDateRange = startDate != null && !startDate.isBlank() && endDate != null && !endDate.isBlank();
        boolean hasDays = !hasDateRange && days != null && days > 0;

        Integer totalClicks = queryTotalClicks(hasDateRange, hasDays, startDate, endDate, days);
        Map<String, BigDecimal> revCommMap = queryRevenueAndCommission(hasDateRange, hasDays, startDate, endDate, days);
        BigDecimal revenue = revCommMap.getOrDefault(KEY_REVENUE, BigDecimal.ZERO);
        BigDecimal commission = revCommMap.getOrDefault(KEY_COMMISSION, BigDecimal.ZERO);

        BigDecimal epc = BigDecimal.ZERO;
        if (totalClicks > 0) {
            epc = commission.divide(new BigDecimal(totalClicks), 2, RoundingMode.HALF_UP);
        }

        Integer totalOrders = queryTotalOrders(hasDateRange, hasDays, startDate, endDate, days);
        double conversionRate = (totalClicks > 0 && totalOrders != null)
                ? (totalOrders.doubleValue() / totalClicks.doubleValue()) * 100.0
                : 0.0;

        return List.of(
                Map.of("id", "clicks", KEY_LABEL, "Tổng lượt Click (Traffic)", KEY_VALUE, totalClicks, KEY_FORMAT, "number"),
                Map.of("id", KEY_REVENUE, KEY_LABEL, "Doanh số ước tính (VND)", KEY_VALUE, revenue, KEY_FORMAT, FORMAT_CURRENCY),
                Map.of("id", KEY_COMMISSION, KEY_LABEL, "Hoa hồng thực nhận (VND)", KEY_VALUE, commission, KEY_FORMAT, FORMAT_CURRENCY),
                Map.of("id", "epc", KEY_LABEL, "EPC (Thu nhập/Click)", KEY_VALUE, epc, KEY_FORMAT, FORMAT_CURRENCY),
                Map.of("id", "conversion", KEY_LABEL, "Tỉ lệ chuyển đổi", KEY_VALUE, String.format("%.2f", conversionRate), KEY_FORMAT, "percent")
        );
    }

    private Integer queryTotalClicks(boolean hasDateRange, boolean hasDays, String startDate, String endDate, Integer days) {
        Integer totalClicks = 0;
        try {
            if (hasDateRange) {
                String sql = "SELECT COUNT(id) FROM affiliate_schema.affiliate_click_logs WHERE DATE(clicked_at) BETWEEN ?::date AND ?::date";
                totalClicks = jdbcTemplate.queryForObject(sql, Integer.class, startDate, endDate);
            } else if (hasDays) {
                String sql = "SELECT COUNT(id) FROM affiliate_schema.affiliate_click_logs WHERE clicked_at >= NOW() - (? * INTERVAL '1 day')";
                totalClicks = jdbcTemplate.queryForObject(sql, Integer.class, days);
            } else {
                String sql = "SELECT COUNT(id) FROM affiliate_schema.affiliate_click_logs";
                totalClicks = jdbcTemplate.queryForObject(sql, Integer.class);
            }
        } catch (Exception e) {
            log.warn("Không thể query affiliate_click_logs: ", e);
        }
        return totalClicks != null ? totalClicks : 0;
    }

    private Map<String, BigDecimal> queryRevenueAndCommission(boolean hasDateRange, boolean hasDays, String startDate, String endDate, Integer days) {
        BigDecimal commission = BigDecimal.ZERO;
        BigDecimal revenue = BigDecimal.ZERO;
        try {
            Map<String, Object> revComm;
            if (hasDateRange) {
                String sql = "SELECT COALESCE(SUM(order_value), 0) as totalRevenue, COALESCE(SUM(commission), 0) as totalCommission " +
                             "FROM affiliate_schema.affiliate_orders WHERE LOWER(status) IN ('paid', 'completed') AND DATE(COALESCE(order_time, created_at)) BETWEEN ?::date AND ?::date";
                revComm = jdbcTemplate.queryForMap(sql, startDate, endDate);
            } else if (hasDays) {
                String sql = "SELECT COALESCE(SUM(order_value), 0) as totalRevenue, COALESCE(SUM(commission), 0) as totalCommission " +
                             "FROM affiliate_schema.affiliate_orders WHERE LOWER(status) IN ('paid', 'completed') AND COALESCE(order_time, created_at) >= NOW() - (? * INTERVAL '1 day')";
                revComm = jdbcTemplate.queryForMap(sql, days);
            } else {
                String sql = "SELECT COALESCE(SUM(order_value), 0) as totalRevenue, COALESCE(SUM(commission), 0) as totalCommission " +
                             "FROM affiliate_schema.affiliate_orders WHERE LOWER(status) IN ('paid', 'completed')";
                revComm = jdbcTemplate.queryForMap(sql);
            }
            if (revComm.get("totalcommission") != null) {
                commission = new BigDecimal(revComm.get("totalcommission").toString());
            }
            if (revComm.get("totalrevenue") != null) {
                revenue = new BigDecimal(revComm.get("totalrevenue").toString());
            }
        } catch (Exception e) {
            log.warn("Không có dữ liệu đơn hàng (orders) để tính toán doanh thu.");
        }
        return Map.of(KEY_REVENUE, revenue, KEY_COMMISSION, commission);
    }

    private Integer queryTotalOrders(boolean hasDateRange, boolean hasDays, String startDate, String endDate, Integer days) {
        Integer totalOrders = 0;
        try {
            if (hasDateRange) {
                String sql = "SELECT COUNT(id) FROM affiliate_schema.affiliate_orders WHERE LOWER(status) IN ('paid', 'completed') AND DATE(COALESCE(order_time, created_at)) BETWEEN ?::date AND ?::date";
                totalOrders = jdbcTemplate.queryForObject(sql, Integer.class, startDate, endDate);
            } else if (hasDays) {
                String sql = "SELECT COUNT(id) FROM affiliate_schema.affiliate_orders WHERE LOWER(status) IN ('paid', 'completed') AND COALESCE(order_time, created_at) >= NOW() - (? * INTERVAL '1 day')";
                totalOrders = jdbcTemplate.queryForObject(sql, Integer.class, days);
            } else {
                String sql = "SELECT COUNT(id) FROM affiliate_schema.affiliate_orders WHERE LOWER(status) IN ('paid', 'completed')";
                totalOrders = jdbcTemplate.queryForObject(sql, Integer.class);
            }
        } catch (Exception e) {
            log.warn("Không thể query tổng đơn hàng cho Dashboard: ", e);
        }
        return totalOrders != null ? totalOrders : 0;
    }

    private List<Map<String, Object>> getRevenueChartData(Integer days, String startDate, String endDate) {
        boolean hasDateRange = startDate != null && !startDate.isBlank() && endDate != null && !endDate.isBlank();
        try {
            if (hasDateRange) {
                String sql = "SELECT TO_CHAR(COALESCE(order_time, created_at), 'YYYY-MM-DD') as date, " +
                        "COALESCE(SUM(order_value), 0) as revenue, " +
                        "COALESCE(SUM(commission), 0) as commission " +
                        "FROM affiliate_schema.affiliate_orders " +
                        "WHERE LOWER(status) IN ('paid', 'completed') AND DATE(COALESCE(order_time, created_at)) BETWEEN ?::date AND ?::date " +
                        "GROUP BY TO_CHAR(COALESCE(order_time, created_at), 'YYYY-MM-DD') " +
                        "ORDER BY date ASC LIMIT 30";
                return jdbcTemplate.queryForList(sql, startDate, endDate);
            } else if (days != null && days > 0) {
                String sql = "SELECT TO_CHAR(COALESCE(order_time, created_at), 'YYYY-MM-DD') as date, " +
                        "COALESCE(SUM(order_value), 0) as revenue, " +
                        "COALESCE(SUM(commission), 0) as commission " +
                        "FROM affiliate_schema.affiliate_orders " +
                        "WHERE LOWER(status) IN ('paid', 'completed') AND COALESCE(order_time, created_at) >= NOW() - (? * INTERVAL '1 day') " +
                        "GROUP BY TO_CHAR(COALESCE(order_time, created_at), 'YYYY-MM-DD') " +
                        "ORDER BY date ASC LIMIT 30";
                return jdbcTemplate.queryForList(sql, days);
            } else {
                String sql = "SELECT TO_CHAR(COALESCE(order_time, created_at), 'YYYY-MM-DD') as date, " +
                        "COALESCE(SUM(order_value), 0) as revenue, " +
                        "COALESCE(SUM(commission), 0) as commission " +
                        "FROM affiliate_schema.affiliate_orders " +
                        "WHERE LOWER(status) IN ('paid', 'completed') " +
                        "GROUP BY TO_CHAR(COALESCE(order_time, created_at), 'YYYY-MM-DD') " +
                        "ORDER BY date ASC LIMIT 30";
                return jdbcTemplate.queryForList(sql);
            }
        } catch (Exception e) {
            return List.of();
        }
    }

    private List<Map<String, Object>> getCommissionDistribution() {
        try {
            String sql = "SELECT COALESCE(p.category, 'Thời trang') as name, COALESCE(SUM(o.commission), 0) as value " +
                    "FROM affiliate_schema.affiliate_orders o " +
                    "JOIN affiliate_schema.affiliate_products p ON o.product_id = p.id " +
                    "WHERE LOWER(o.status) IN ('paid', 'completed') " +
                    "GROUP BY p.category";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            return List.of();
        }
    }

    private List<Map<String, Object>> getTopProducts() {
        try {
            String sql = "SELECT p.id, p.name, COALESCE(p.category, 'Archive Fashion') as category, " +
                    "COALESCE(p.click_count, 0) as clicks, " +
                    "COALESCE(SUM(o.order_value), 0) as revenue, " +
                    "COALESCE(SUM(o.commission), 0) as commission " +
                    "FROM affiliate_schema.affiliate_products p " +
                    "LEFT JOIN affiliate_schema.affiliate_orders o ON p.id = o.product_id AND LOWER(o.status) IN ('paid', 'completed') " +
                    "GROUP BY p.id, p.name, p.category, p.click_count " +
                    "ORDER BY clicks DESC, commission DESC LIMIT 5";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            return List.of();
        }
    }

    private List<Map<String, Object>> getRecentClicks() {
        try {
            String sql = "SELECT id, ip_address as ipAddress, product_id as productId, " +
                    "utm_source as utmSource, utm_campaign as utmCampaign, clicked_at as clickedAt " +
                    "FROM affiliate_schema.affiliate_click_logs " +
                    "ORDER BY clicked_at DESC LIMIT 10";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            return List.of();
        }
    }

    private List<Map<String, Object>> getReferrerSources() {
        try {
            String sql = "SELECT COALESCE(utm_source, 'Direct / Organic') as source, COUNT(id) as visitors " +
                    "FROM affiliate_schema.affiliate_click_logs " +
                    "GROUP BY utm_source " +
                    "ORDER BY visitors DESC LIMIT 5";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            return List.of();
        }
    }
}
