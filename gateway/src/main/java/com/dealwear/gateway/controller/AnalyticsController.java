package com.dealwear.gateway.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Range;
import reactor.core.publisher.Mono;
import java.time.Duration;
import java.util.*;

/**
 * Production-grade Web Analytics Controller.
 * Uses Redis as persistent event store (survives gateway restarts & supports multi-instance clusters).
 * Events are stored with a 7-day TTL and deduplicated to prevent heartbeat spam inflation.
 */
@Slf4j
@RestController
@RequestMapping({"/api/analytics", "/api/v1/analytics"})
@RequiredArgsConstructor
public class AnalyticsController {

    private final ReactiveStringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String EVENTS_KEY = "dw:analytics:events";
    private static final String ACTIVE_USERS_KEY = "dw:analytics:active_users";
    private static final String DEDUP_PREFIX = "dw:analytics:dedup:";
    private static final Duration EVENT_TTL = Duration.ofDays(7);
    /** Minimum interval between pageview events from the same visitor on the same page */
    private static final Duration DEDUP_WINDOW = Duration.ofSeconds(30);
    private static final long MAX_EVENTS = 5000;

    private static final String PERCENT_FORMAT = "%.1f%%";
    private static final String KEY_PAGEVIEWS = "pageviews";
    private static final String KEY_VISITORS = "visitors";
    private static final String KEY_STATUS = "status";
    private static final String KEY_VISITOR_ID = "visitorId";
    private static final String KEY_SERVER_TIMESTAMP = "serverTimestamp";

    // ─────────────────────────────────────────────────────────
    // POST /api/analytics/track — Receive pageview beacon
    // ─────────────────────────────────────────────────────────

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
                        // Duplicate heartbeat — skip storage, still return OK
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

    // ─────────────────────────────────────────────────────────
    // GET /api/analytics/stats — Aggregate metrics from Redis
    // ─────────────────────────────────────────────────────────

    @GetMapping("/stats")
    public Mono<ResponseEntity<Map<String, Object>>> getAnalyticsStats() {
        long fiveMinsAgo = System.currentTimeMillis() - 5 * 60 * 1000;
        
        // 1. Get active visitors from ZSET (score >= 5 minutes ago)
        Mono<Long> activeUsersMono = redisTemplate.opsForZSet()
                .count(ACTIVE_USERS_KEY, Range.closed((double) fiveMinsAgo, Double.POSITIVE_INFINITY))
                .defaultIfEmpty(0L);

        // 2. Get historical events for other stats
        Mono<List<Map<String, Object>>> eventsMono = redisTemplate.opsForList().range(EVENTS_KEY, 0, MAX_EVENTS - 1)
                .collectList()
                .map(rawList -> rawList.stream()
                        .map(this::parseEvent)
                        .filter(Objects::nonNull)
                        .toList());

        return Mono.zip(activeUsersMono, eventsMono)
                .map(tuple -> {
                    long activeCount = tuple.getT1();
                    List<Map<String, Object>> events = tuple.getT2();
                    return ResponseEntity.ok(computeStats(events, activeCount));
                })
                .onErrorResume(ex -> {
                    log.warn("Redis analytics stats error: {}", ex.getMessage());
                    return Mono.just(ResponseEntity.ok(computeStats(Collections.emptyList(), 0L)));
                });
    }

    // ─────────────────────────────────────────────────────────
    // Private: Parse & Compute
    // ─────────────────────────────────────────────────────────

    private Map<String, Object> parseEvent(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (JsonProcessingException e) {
            return null;
        }
    }

    private Map<String, Object> computeStats(List<Map<String, Object>> events, long activeNowCount) {
        long now = System.currentTimeMillis();

        Set<String> uniqueVisitors = new HashSet<>();
        Set<String> uniqueSessions = new HashSet<>();
        Map<String, Integer> deviceCounts = new HashMap<>();
        Map<String, Integer> pageMap = new HashMap<>();
        Map<String, Set<String>> pageVisitorMap = new HashMap<>();
        Map<String, Set<String>> sourceVisitorMap = new HashMap<>();

        for (Map<String, Object> evt : events) {
            Object tsObj = evt.get(KEY_SERVER_TIMESTAMP);
            long ts = tsObj instanceof Number number ? number.longValue() : now;
            String visitorId = String.valueOf(evt.getOrDefault(KEY_VISITOR_ID, "anon"));
            String sessionId = String.valueOf(evt.getOrDefault("sessionId", "ses"));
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
        result.put("hourlyBuckets", computeHourlyBuckets(events, now));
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

    private List<Map<String, Object>> computeHourlyBuckets(List<Map<String, Object>> events, long now) {
        String[] bucketLabels = {"07:00", "11:00", "15:00", "19:00", "22:00", "02:00"};
        int[] pvCounts = new int[6];
        @SuppressWarnings("unchecked")
        Set<String>[] bucketVisitorSets = new HashSet[6];
        for (int i = 0; i < 6; i++) {
            bucketVisitorSets[i] = new HashSet<>();
        }

        long last24h = now - 24 * 60 * 60 * 1000L;

        for (Map<String, Object> evt : events) {
            Object tsObj = evt.get(KEY_SERVER_TIMESTAMP);
            long ts = tsObj instanceof Number number ? number.longValue() : now;
            if (ts < last24h) {
                continue; // Only count events within the last 24 hours for 24h hourly buckets
            }
            Calendar cal = Calendar.getInstance();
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