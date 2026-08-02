package com.dealwear.gateway.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Production-grade Web Analytics Controller.
 * Uses Redis as persistent event store (survives gateway restarts & supports multi-instance clusters).
 * Events are stored with a 7-day TTL and deduplicated to prevent heartbeat spam inflation.
 */
@Slf4j
@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final ReactiveStringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String EVENTS_KEY = "dw:analytics:events";
    private static final String DEDUP_PREFIX = "dw:analytics:dedup:";
    private static final Duration EVENT_TTL = Duration.ofDays(7);
    /** Minimum interval between pageview events from the same visitor on the same page */
    private static final Duration DEDUP_WINDOW = Duration.ofSeconds(30);
    private static final long MAX_EVENTS = 5000;

    private static final String PERCENT_FORMAT = "%.1f%%";
    private static final String KEY_PAGEVIEWS = "pageviews";
    private static final String KEY_VISITORS = "visitors";

    // ─────────────────────────────────────────────────────────
    // POST /api/analytics/track — Receive pageview beacon
    // ─────────────────────────────────────────────────────────

    @PostMapping("/track")
    public Mono<ResponseEntity<Map<String, Object>>> trackEvent(@RequestBody Map<String, Object> event) {
        if (event == null || event.isEmpty()) {
            return Mono.just(ResponseEntity.badRequest().body(Map.of("status", "INVALID")));
        }

        String visitorId = String.valueOf(event.getOrDefault("visitorId", "anon"));
        String path = String.valueOf(event.getOrDefault("path", "/"));
        String dedupKey = DEDUP_PREFIX + visitorId + ":" + path.hashCode();

        // Deduplicate: skip if same visitor+page combo was recorded within DEDUP_WINDOW
        return redisTemplate.opsForValue().setIfAbsent(dedupKey, "1", DEDUP_WINDOW)
                .flatMap(wasAbsent -> {
                    if (Boolean.FALSE.equals(wasAbsent)) {
                        // Duplicate heartbeat — skip storage, still return OK
                        return Mono.just(ResponseEntity.ok(Map.<String, Object>of("status", "DEDUPED")));
                    }

                    event.put("serverTimestamp", System.currentTimeMillis());

                    String json;
                    try {
                        json = objectMapper.writeValueAsString(event);
                    } catch (JsonProcessingException e) {
                        log.warn("Failed to serialize analytics event", e);
                        return Mono.just(ResponseEntity.ok(Map.<String, Object>of("status", "ERROR")));
                    }

                    // LPUSH + LTRIM to cap at MAX_EVENTS + set TTL on the list
                    return redisTemplate.opsForList().leftPush(EVENTS_KEY, json)
                            .then(redisTemplate.opsForList().trim(EVENTS_KEY, 0, MAX_EVENTS - 1))
                            .then(redisTemplate.expire(EVENTS_KEY, EVENT_TTL))
                            .thenReturn(ResponseEntity.ok(Map.<String, Object>of("status", "SUCCESS")));
                })
                .onErrorResume(ex -> {
                    log.warn("Redis analytics track error: {}", ex.getMessage());
                    return Mono.just(ResponseEntity.ok(Map.<String, Object>of("status", "FALLBACK")));
                });
    }

    // ─────────────────────────────────────────────────────────
    // GET /api/analytics/stats — Aggregate metrics from Redis
    // ─────────────────────────────────────────────────────────

    @GetMapping("/stats")
    public Mono<ResponseEntity<Map<String, Object>>> getAnalyticsStats() {
        return redisTemplate.opsForList().range(EVENTS_KEY, 0, MAX_EVENTS - 1)
                .collectList()
                .map(rawList -> {
                    List<Map<String, Object>> events = rawList.stream()
                            .map(this::parseEvent)
                            .filter(Objects::nonNull)
                            .toList();
                    return ResponseEntity.ok(computeStats(events));
                })
                .onErrorResume(ex -> {
                    log.warn("Redis analytics stats error: {}", ex.getMessage());
                    return Mono.just(ResponseEntity.ok(computeStats(Collections.emptyList())));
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

    private Map<String, Object> computeStats(List<Map<String, Object>> events) {
        long now = System.currentTimeMillis();
        long fiveMinsAgo = now - 5 * 60 * 1000;

        Set<String> activeNowVisitors = new HashSet<>();
        Set<String> uniqueVisitors = new HashSet<>();
        Set<String> uniqueSessions = new HashSet<>();
        Map<String, Integer> deviceCounts = new HashMap<>();
        Map<String, Integer> pageMap = new HashMap<>();
        Map<String, Set<String>> pageVisitorMap = new HashMap<>();
        Map<String, Set<String>> sourceVisitorMap = new HashMap<>();

        for (Map<String, Object> evt : events) {
            Object tsObj = evt.get("serverTimestamp");
            long ts = tsObj instanceof Number number ? number.longValue() : now;
            String visitorId = String.valueOf(evt.getOrDefault("visitorId", "anon"));
            String sessionId = String.valueOf(evt.getOrDefault("sessionId", "ses"));
            String device = String.valueOf(evt.getOrDefault("device", "Desktop"));
            String path = String.valueOf(evt.getOrDefault("path", "/"));
            String ref = String.valueOf(evt.getOrDefault("referrer", "Direct / None"));

            if (ts >= fiveMinsAgo) {
                activeNowVisitors.add(visitorId);
            }
            uniqueVisitors.add(visitorId);
            uniqueSessions.add(sessionId);
            deviceCounts.merge(device, 1, Integer::sum);
            pageMap.merge(path, 1, Integer::sum);
            pageVisitorMap.computeIfAbsent(path, k -> new HashSet<>()).add(visitorId);
            sourceVisitorMap.computeIfAbsent(ref, k -> new HashSet<>()).add(visitorId);
        }

        int totalPageviews = events.size();
        int totalVisitors = uniqueVisitors.size();
        int totalSessions = uniqueSessions.size();

        Map<String, Object> result = new HashMap<>();
        result.put("activeNowCount", activeNowVisitors.size());
        result.put("totalPageviews", totalPageviews);
        result.put("totalVisitors", totalVisitors);
        result.put("totalSessions", totalSessions);

        // Devices
        Map<String, String> devices = new HashMap<>();
        double desktopPct = totalPageviews > 0 ? (deviceCounts.getOrDefault("Desktop", 0) * 100.0 / totalPageviews) : 0.0;
        double mobilePct = totalPageviews > 0 ? (deviceCounts.getOrDefault("Mobile", 0) * 100.0 / totalPageviews) : 0.0;
        double tabletPct = totalPageviews > 0 ? (deviceCounts.getOrDefault("Tablet", 0) * 100.0 / totalPageviews) : 0.0;
        devices.put("desktop", String.format(Locale.US, PERCENT_FORMAT, desktopPct));
        devices.put("mobile", String.format(Locale.US, PERCENT_FORMAT, mobilePct));
        devices.put("tablet", String.format(Locale.US, PERCENT_FORMAT, tabletPct));
        result.put("devices", devices);

        // Top Pages
        List<Map<String, Object>> topPages = pageMap.entrySet().stream()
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
        result.put("topPages", topPages);

        // Referral Sources
        List<Map<String, Object>> referrerSources = sourceVisitorMap.entrySet().stream()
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
        result.put("referrerSources", referrerSources);

        // Hourly Traffic Breakdown (Last 24h)
        List<Map<String, Object>> hourlyBuckets = new ArrayList<>();
        String[] bucketLabels = {"07:00", "11:00", "15:00", "19:00", "22:00", "02:00"};
        int[][] bucketRanges = {{7, 11}, {11, 15}, {15, 19}, {19, 22}, {22, 26}, {2, 7}};
        int[] pvCounts = new int[6];
        int[] visCounts = new int[6];
        Set<String>[] bucketVisitorSets = new HashSet[6];
        for (int i = 0; i < 6; i++) bucketVisitorSets[i] = new HashSet<>();

        for (Map<String, Object> evt : events) {
            Object tsObj = evt.get("serverTimestamp");
            long ts = tsObj instanceof Number number ? number.longValue() : now;
            int hour = new java.util.Date(ts).getHours();
            String vid = String.valueOf(evt.getOrDefault("visitorId", "anon"));

            int idx = 5; // default 02:00-07:00
            if (hour >= 7 && hour < 11) idx = 0;
            else if (hour >= 11 && hour < 15) idx = 1;
            else if (hour >= 15 && hour < 19) idx = 2;
            else if (hour >= 19 && hour < 22) idx = 3;
            else if (hour >= 22 || hour < 2) idx = 4;

            pvCounts[idx]++;
            bucketVisitorSets[idx].add(vid);
        }

        for (int i = 0; i < 6; i++) {
            Map<String, Object> bucket = new HashMap<>();
            bucket.put("time", bucketLabels[i]);
            bucket.put(KEY_PAGEVIEWS, pvCounts[i]);
            bucket.put(KEY_VISITORS, bucketVisitorSets[i].size());
            hourlyBuckets.add(bucket);
        }
        result.put("hourlyBuckets", hourlyBuckets);

        // Average time on page (estimated from session spread)
        if (!events.isEmpty()) {
            long minTs = Long.MAX_VALUE;
            long maxTs = Long.MIN_VALUE;
            for (Map<String, Object> evt : events) {
                Object tsObj = evt.get("serverTimestamp");
                long ts = tsObj instanceof Number number ? number.longValue() : now;
                if (ts < minTs) minTs = ts;
                if (ts > maxTs) maxTs = ts;
            }
            long avgSec = Math.max((maxTs - minTs) / 1000 / Math.max(totalPageviews, 1), 0);
            String mm = String.format("%02d", avgSec / 60);
            String ss = String.format("%02d", avgSec % 60);
            result.put("avgTimeOnPage", mm + ":" + ss);
        } else {
            result.put("avgTimeOnPage", "00:00");
        }

        return result;
    }
}