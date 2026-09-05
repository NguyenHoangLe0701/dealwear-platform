package com.dealwear.gateway.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Range;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsController.class);

    private final ReactiveStringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    public AnalyticsController(ReactiveStringRedisTemplate redisTemplate, ObjectMapper objectMapper) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
    }

    private static final String EVENTS_KEY = "analytics:events";
    private static final String ACTIVE_USERS_KEY = "analytics:active_users";
    private static final String DEDUP_PREFIX = "analytics:dedup:";

    // Retain events for 31 days in Redis for historical trend analysis
    private static final Duration EVENT_TTL = Duration.ofDays(31);
    private static final Duration DEDUP_WINDOW = Duration.ofSeconds(30);
    private static final long MAX_EVENTS = 50000;

    private static final String PERCENT_FORMAT = "%.1f%%";
    private static final String KEY_PAGEVIEWS = "pageviews";
    private static final String KEY_VISITORS = "visitors";
    private static final String KEY_STATUS = "status";
    private static final String KEY_VISITOR_ID = "visitorId";
    private static final String KEY_SERVER_TIMESTAMP = "serverTimestamp";
    private static final ZoneId ZONE_VN = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter DISPLAY_DATE_FMT = DateTimeFormatter.ofPattern("dd/MM");

    // =========================================================================
    // POST /api/analytics/track - Receive pageview beacon
    // =========================================================================

    @PostMapping("/track")
    public Mono<ResponseEntity<Map<String, Object>>> trackEvent(@RequestBody Map<String, Object> event) {
        if (event == null || event.isEmpty()) {
            return Mono.just(ResponseEntity.badRequest().body(Map.of(KEY_STATUS, "INVALID")));
        }

        String visitorId = String.valueOf(event.getOrDefault(KEY_VISITOR_ID, "anon"));
        String path = String.valueOf(event.getOrDefault("path", "/"));
        String dedupKey = DEDUP_PREFIX + visitorId + ":" + path.hashCode();

        // Deduplicate: skip if same visitor+page combo was recorded within DEDUP_WINDOW
        return redisTemplate.opsForValue().setIfAbsent(dedupKey, "1", DEDUP_WINDOW)
                .flatMap(wasAbsent -> {
                    if (Boolean.FALSE.equals(wasAbsent)) {
                        // Duplicate heartbeat - skip storage, still return OK
                        return Mono.just(ResponseEntity.ok(Map.<String, Object>of(KEY_STATUS, "DEDUPED")));
                    }

                    event.put(KEY_SERVER_TIMESTAMP, System.currentTimeMillis());

                    // Track presence in ZSET for realtime active count (Score = current timestamp)
                    Mono<Boolean> trackPresence = redisTemplate.opsForZSet()
                            .add(ACTIVE_USERS_KEY, visitorId, System.currentTimeMillis());

                    String eventType = String.valueOf(event.getOrDefault("eventType", "page_view"));
                    if ("heartbeat".equalsIgnoreCase(eventType)) {
                        // For heartbeats, we only update presence, do NOT push to EVENTS_KEY to avoid spamming pageviews
                        return trackPresence.thenReturn(ResponseEntity.ok(Map.<String, Object>of(KEY_STATUS, "SUCCESS")));
                    }

                    String json;
                    try {
                        json = objectMapper.writeValueAsString(event);
                    } catch (JsonProcessingException e) {
                        log.warn("Failed to serialize analytics event", e);
                        return Mono.just(ResponseEntity.badRequest().body(Map.<String, Object>of(KEY_STATUS, "ERROR")));
                    }

                    // LPUSH + LTRIM to cap at MAX_EVENTS + set TTL on the list
                    return trackPresence.then(redisTemplate.opsForList().leftPush(EVENTS_KEY, json))
                            .then(redisTemplate.opsForList().trim(EVENTS_KEY, 0, MAX_EVENTS - 1))
                            .then(redisTemplate.expire(EVENTS_KEY, EVENT_TTL))
                            .then(redisTemplate.expire(ACTIVE_USERS_KEY, EVENT_TTL)) // Keep zset clean
                            .thenReturn(ResponseEntity.ok(Map.<String, Object>of(KEY_STATUS, "SUCCESS")));
                })
                .onErrorResume(ex -> {
                    log.warn("Redis analytics track error: {}", ex.getMessage());
                    return Mono.just(ResponseEntity.ok(Map.<String, Object>of(KEY_STATUS, "FALLBACK")));
                });
    }

    // =========================================================================
    // GET /api/analytics/stats - Query dashboard stats
    // =========================================================================

    @GetMapping("/stats")
    public Mono<ResponseEntity<Map<String, Object>>> getAnalyticsStats(
            @RequestParam(required = false) Integer days,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {

        long fiveMinsAgo = System.currentTimeMillis() - 5 * 60 * 1000;

        // 1. Get active visitors from ZSET (score >= 5 minutes ago) - always realtime
        Mono<Long> activeUsersMono = redisTemplate.opsForZSet()
                .count(ACTIVE_USERS_KEY, Range.closed((double) fiveMinsAgo, Double.POSITIVE_INFINITY))
                .defaultIfEmpty(0L);

        // 2. Get all historical events from Redis
        Mono<List<Map<String, Object>>> eventsMono = redisTemplate.opsForList().range(EVENTS_KEY, 0, MAX_EVENTS - 1)
                .collectList()
                .map(rawList -> rawList.stream()
                        .map(this::parseEvent)
                        .filter(evt -> evt != null && !evt.isEmpty())
                        .toList());

        // 3. Resolve the time range boundaries
        final long[] timeRange = resolveTimeRange(days, startDate, endDate);
        final long rangeStartMs = timeRange[0];
        final long rangeEndMs = timeRange[1];
        final int rangeDays = (rangeStartMs <= 0L) ? 30 : (int) Math.max(1, (rangeEndMs - rangeStartMs) / (24 * 60 * 60 * 1000L));

        return Mono.zip(activeUsersMono, eventsMono)
                .map(tuple -> {
                    long activeCount = tuple.getT1();
                    List<Map<String, Object>> allEvents = tuple.getT2();

                    // 4. Filter events by the resolved time range
                    List<Map<String, Object>> filteredEvents = filterEventsByTimeRange(allEvents, rangeStartMs, rangeEndMs);

                    return ResponseEntity.ok(computeStats(filteredEvents, activeCount, rangeDays, rangeStartMs, rangeEndMs));
                })
                .onErrorResume(ex -> {
                    log.warn("Redis analytics stats error: {}", ex.getMessage());
                    return Mono.just(ResponseEntity.ok(computeStats(Collections.emptyList(), 0L, 1, 0L, System.currentTimeMillis())));
                });
    }

    // =========================================================================
    // Private: Time Range Resolution
    // =========================================================================

    /**
     * Resolves query parameters into [startMs, endMs] epoch boundaries.
     * Priority: startDate+endDate (custom range) > days > default (all time = 0L).
     */
    private long[] resolveTimeRange(Integer days, String startDate, String endDate) {
        long now = System.currentTimeMillis();

        // Custom date range takes priority
        if (startDate != null && !startDate.isBlank() && endDate != null && !endDate.isBlank()) {
            try {
                LocalDate start = LocalDate.parse(startDate, DATE_FMT);
                LocalDate end = LocalDate.parse(endDate, DATE_FMT);
                if (start.isAfter(end)) {
                    LocalDate tmp = start;
                    start = end;
                    end = tmp;
                }
                long startMs = start.atStartOfDay(ZONE_VN).toInstant().toEpochMilli();
                // endDate is inclusive, so we set endMs to end-of-day
                long endMs = end.plusDays(1).atStartOfDay(ZONE_VN).toInstant().toEpochMilli() - 1;
                return new long[]{startMs, Math.min(endMs, now)};
            } catch (DateTimeParseException e) {
                log.warn("Invalid date format: startDate={}, endDate={}", startDate, endDate);
            }
        }

        // Days-based range: align to start-of-day in Vietnam timezone for exact accuracy
        if (days != null && days > 0) {
            long startMs = java.time.ZonedDateTime.now(ZONE_VN)
                    .minusDays(days)
                    .toLocalDate()
                    .atStartOfDay(ZONE_VN)
                    .toInstant()
                    .toEpochMilli();
            return new long[]{startMs, now};
        }

        // Default: no filter params = all time (return everything in Redis)
        return new long[]{0L, now};
    }

    /**
     * Filters events list to only include events within [rangeStartMs, rangeEndMs].
     */
    private List<Map<String, Object>> filterEventsByTimeRange(List<Map<String, Object>> events, long rangeStartMs, long rangeEndMs) {
        if (rangeStartMs <= 0L) {
            return events;
        }
        List<Map<String, Object>> filtered = new ArrayList<>();
        for (Map<String, Object> evt : events) {
            Object tsObj = evt.get(KEY_SERVER_TIMESTAMP);
            if (tsObj instanceof Number number) {
                long ts = number.longValue();
                if (ts >= rangeStartMs && ts <= rangeEndMs) {
                    filtered.add(evt);
                }
            }
        }
        return filtered;
    }

    // =========================================================================
    // Private: Parse & Compute
    // =========================================================================

    private Map<String, Object> parseEvent(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (JsonProcessingException e) {
            return Map.of();
        }
    }

    private Map<String, Object> computeStats(List<Map<String, Object>> events, long activeNowCount,
                                              int rangeDays, long rangeStartMs, long rangeEndMs) {
        long now = System.currentTimeMillis();

        Set<String> uniqueVisitors = new HashSet<>();
        Set<String> uniqueSessions = new HashSet<>();
        Map<String, Integer> deviceCounts = new HashMap<>();
        Map<String, Integer> pageMap = new HashMap<>();
        Map<String, Set<String>> pageVisitorMap = new HashMap<>();
        Map<String, Set<String>> sourceVisitorMap = new HashMap<>();

        for (Map<String, Object> evt : events) {
            String visitorId = String.valueOf(evt.getOrDefault(KEY_VISITOR_ID, "anon"));
            String sessionId = String.valueOf(evt.getOrDefault("sessionId", visitorId));
            String device = String.valueOf(evt.getOrDefault("device", "Desktop"));
            String path = String.valueOf(evt.getOrDefault("path", "/"));
            String ref = String.valueOf(evt.getOrDefault("referrer", "Direct / None"));

            uniqueVisitors.add(visitorId);
            uniqueSessions.add(sessionId);
            deviceCounts.merge(device, 1, Integer::sum);
            pageMap.merge(path, 1, Integer::sum);
            pageVisitorMap.computeIfAbsent(path, k -> new HashSet<>()).add(visitorId);
            sourceVisitorMap.computeIfAbsent(ref, k -> new HashSet<>()).add(visitorId);
        }

        int totalPageviews = events.size();

        Map<String, Object> result = new HashMap<>();
        result.put("activeNowCount", activeNowCount);
        result.put("totalPageviews", totalPageviews);
        result.put("totalVisitors", uniqueVisitors.size());
        result.put("totalSessions", uniqueSessions.size());

        result.put("devices", computeDeviceStats(totalPageviews, deviceCounts));
        result.put("topPages", computeTopPages(pageMap, pageVisitorMap));
        result.put("referrerSources", computeReferrerSources(sourceVisitorMap));

        // Decide bucket type based on range length
        if (rangeDays > 1) {
            result.put("hourlyBuckets", computeDailyBuckets(events, rangeStartMs, rangeEndMs));
            result.put("bucketType", "daily");
        } else {
            result.put("hourlyBuckets", computeHourlyBuckets(events, now));
            result.put("bucketType", "hourly");
        }

        result.put("avgTimeOnPage", computeAvgTimeOnPage(events, totalPageviews, now));

        return result;
    }

    private Map<String, String> computeDeviceStats(int totalPageviews, Map<String, Integer> deviceCounts) {
        double desktopPct = totalPageviews > 0 ? (deviceCounts.getOrDefault("Desktop", 0) * 100.0 / totalPageviews) : 0.0;
        double mobilePct = totalPageviews > 0 ? (deviceCounts.getOrDefault("Mobile", 0) * 100.0 / totalPageviews) : 0.0;
        double tabletPct = totalPageviews > 0 ? (deviceCounts.getOrDefault("Tablet", 0) * 100.0 / totalPageviews) : 0.0;

        Map<String, String> devices = new HashMap<>();
        devices.put("desktop", String.format(Locale.US, PERCENT_FORMAT, desktopPct));
        devices.put("mobile", String.format(Locale.US, PERCENT_FORMAT, mobilePct));
        devices.put("tablet", String.format(Locale.US, PERCENT_FORMAT, tabletPct));
        return devices;
    }

    private List<Map<String, Object>> computeTopPages(Map<String, Integer> pageMap, Map<String, Set<String>> pageVisitorMap) {
        return pageMap.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("path", e.getKey());
                    m.put(KEY_PAGEVIEWS, e.getValue());
                    m.put(KEY_VISITORS, pageVisitorMap.getOrDefault(e.getKey(), Collections.emptySet()).size());
                    m.put("bounceRate", "0%");
                    return m;
                })
                .sorted((a, b) -> Integer.compare((Integer) b.get(KEY_PAGEVIEWS), (Integer) a.get(KEY_PAGEVIEWS)))
                .limit(10)
                .toList();
    }

    private List<Map<String, Object>> computeReferrerSources(Map<String, Set<String>> sourceVisitorMap) {
        return sourceVisitorMap.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("source", e.getKey());
                    m.put(KEY_VISITORS, e.getValue().size());
                    m.put("bounceRate", "0%");
                    m.put("goal", 0);
                    return m;
                })
                .sorted((a, b) -> Integer.compare((Integer) b.get(KEY_VISITORS), (Integer) a.get(KEY_VISITORS)))
                .toList();
    }

    // =========================================================================
    // Daily Buckets - for multi-day ranges (7 days, 30 days, custom)
    // =========================================================================

    /**
     * Groups events into daily buckets between rangeStartMs and rangeEndMs.
     * Each bucket represents one calendar day (Vietnam timezone).
     * Returns all days in the range, including days with zero events.
     */
    private List<Map<String, Object>> computeDailyBuckets(List<Map<String, Object>> events, long rangeStartMs, long rangeEndMs) {
        // Build a map of date -> aggregated data
        Map<String, Integer> dailyPvCounts = new LinkedHashMap<>();
        Map<String, Set<String>> dailyVisitorSets = new LinkedHashMap<>();

        // Pre-fill all days in range (ensures zero-value days appear on chart)
        LocalDate endDate = LocalDate.ofInstant(java.time.Instant.ofEpochMilli(rangeEndMs), ZONE_VN);
        LocalDate startDate;

        if (rangeStartMs <= 0) {
            // Safety cap for "All Time": cap to earliest event date or max 31 days ago to prevent huge bucket lists
            long earliestTs = events.stream()
                    .map(e -> e.get(KEY_SERVER_TIMESTAMP))
                    .filter(Number.class::isInstance)
                    .mapToLong(e -> ((Number) e).longValue())
                    .min()
                    .orElseGet(() -> System.currentTimeMillis() - 30L * 24 * 60 * 60 * 1000);
            LocalDate earliestDate = LocalDate.ofInstant(java.time.Instant.ofEpochMilli(earliestTs), ZONE_VN);
            LocalDate maxPastDate = endDate.minusDays(30);
            startDate = earliestDate.isBefore(maxPastDate) ? maxPastDate : earliestDate;
        } else {
            startDate = LocalDate.ofInstant(java.time.Instant.ofEpochMilli(rangeStartMs), ZONE_VN);
        }

        for (LocalDate d = startDate; !d.isAfter(endDate); d = d.plusDays(1)) {
            String key = d.format(DATE_FMT);
            dailyPvCounts.put(key, 0);
            dailyVisitorSets.put(key, new HashSet<>());
        }

        // Assign each event to its calendar day
        for (Map<String, Object> evt : events) {
            Object tsObj = evt.get(KEY_SERVER_TIMESTAMP);
            if (!(tsObj instanceof Number number)) continue;
            long ts = number.longValue();

            LocalDate eventDate = LocalDate.ofInstant(java.time.Instant.ofEpochMilli(ts), ZONE_VN);
            String dateKey = eventDate.format(DATE_FMT);

            if (dailyPvCounts.containsKey(dateKey)) {
                dailyPvCounts.merge(dateKey, 1, Integer::sum);
                dailyVisitorSets.computeIfAbsent(dateKey, k -> new HashSet<>())
                        .add(String.valueOf(evt.getOrDefault(KEY_VISITOR_ID, "anon")));
            }
        }

        // Build response list in chronological order
        List<Map<String, Object>> buckets = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : dailyPvCounts.entrySet()) {
            String dateKey = entry.getKey();
            Map<String, Object> bucket = new HashMap<>();
            try {
                LocalDate d = LocalDate.parse(dateKey, DATE_FMT);
                bucket.put("time", d.format(DISPLAY_DATE_FMT));
            } catch (DateTimeParseException e) {
                bucket.put("time", dateKey);
            }
            bucket.put(KEY_PAGEVIEWS, entry.getValue());
            bucket.put(KEY_VISITORS, dailyVisitorSets.getOrDefault(dateKey, Collections.emptySet()).size());
            buckets.add(bucket);
        }
        return buckets;
    }

    // =========================================================================
    // Hourly Buckets - for single-day / today view
    // =========================================================================

    private List<Map<String, Object>> computeHourlyBuckets(List<Map<String, Object>> events, long now) {
        String[] bucketLabels = {"07:00", "11:00", "15:00", "19:00", "22:00", "02:00"};
        int[] pvCounts = new int[6];
        @SuppressWarnings("unchecked")
        Set<String>[] bucketVisitorSets = new HashSet[6];
        for (int i = 0; i < 6; i++) {
            bucketVisitorSets[i] = new HashSet<>();
        }

        for (Map<String, Object> evt : events) {
            Object tsObj = evt.get(KEY_SERVER_TIMESTAMP);
            long ts = tsObj instanceof Number number ? number.longValue() : now;
            Calendar cal = Calendar.getInstance(TimeZone.getTimeZone(ZONE_VN));
            cal.setTimeInMillis(ts);
            int hour = cal.get(Calendar.HOUR_OF_DAY);
            String vid = String.valueOf(evt.getOrDefault(KEY_VISITOR_ID, "anon"));

            int idx = resolveHourBucketIndex(hour);
            pvCounts[idx]++;
            bucketVisitorSets[idx].add(vid);
        }

        List<Map<String, Object>> hourlyBuckets = new ArrayList<>();
        for (int i = 0; i < 6; i++) {
            Map<String, Object> bucket = new HashMap<>();
            bucket.put("time", bucketLabels[i]);
            bucket.put(KEY_PAGEVIEWS, pvCounts[i]);
            bucket.put(KEY_VISITORS, bucketVisitorSets[i].size());
            hourlyBuckets.add(bucket);
        }
        return hourlyBuckets;
    }

    private int resolveHourBucketIndex(int hour) {
        if (hour >= 7 && hour < 11) return 0;
        if (hour >= 11 && hour < 15) return 1;
        if (hour >= 15 && hour < 19) return 2;
        if (hour >= 19 && hour < 22) return 3;
        if (hour >= 22 || hour < 2) return 4;
        return 5;
    }

    private String computeAvgTimeOnPage(List<Map<String, Object>> events, int totalPageviews, long now) {
        if (events.isEmpty()) {
            return "00:00";
        }

        long minTs = Long.MAX_VALUE;
        long maxTs = Long.MIN_VALUE;
        for (Map<String, Object> evt : events) {
            Object tsObj = evt.get(KEY_SERVER_TIMESTAMP);
            long ts = tsObj instanceof Number number ? number.longValue() : now;
            if (ts < minTs) minTs = ts;
            if (ts > maxTs) maxTs = ts;
        }

        long avgSec = Math.max((maxTs - minTs) / 1000 / Math.max(totalPageviews, 1), 0);
        String mm = String.format(Locale.US, "%02d", avgSec / 60);
        String ss = String.format(Locale.US, "%02d", avgSec % 60);
        return mm + ":" + ss;
    }
}