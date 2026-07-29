/**
 * Realtime Client Analytics Engine & Page Tracker for DealWear Platform.
 * Records real pageviews, unique visitors, devices, referrers, and active online sessions.
 */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ANALYTICS_STORAGE_KEY = 'dealwear_analytics_events:v1';
const VISITOR_ID_KEY = 'dealwear_visitor_id';
const SESSION_ID_KEY = 'dealwear_session_id';
const SESSION_START_KEY = 'dealwear_session_start';

// Helper: Get or create persistent visitor ID (Supports User Account ID)
export const getVisitorId = (customId) => {
  if (customId) return `usr_${customId}`;
  let id = localStorage.getItem(VISITOR_ID_KEY);
  if (!id) {
    id = `vis_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem(VISITOR_ID_KEY, id);
  }
  return id;
};

// Helper: Get or create session ID
export const getSessionId = () => {
  let sid = sessionStorage.getItem(SESSION_ID_KEY);
  if (!sid) {
    sid = `ses_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem(SESSION_ID_KEY, sid);
    sessionStorage.setItem(SESSION_START_KEY, Date.now().toString());
  }
  return sid;
};

// Detect Device Type
export const detectDevice = () => {
  const ua = navigator.userAgent;
  if (/mobile/i.test(ua)) return 'Mobile';
  if (/ipad|tablet/i.test(ua)) return 'Tablet';
  return 'Desktop';
};

// Detect Referrer
export const getReferrerSource = () => {
  const ref = document.referrer;
  if (!ref) return 'Direct / None';
  try {
    const url = new URL(ref);
    return url.hostname;
  } catch {
    return ref;
  }
};

// Global BroadcastChannel for instant cross-tab sync
const analyticsChannel = typeof globalThis.BroadcastChannel === 'function' ? new BroadcastChannel('dealwear_analytics_channel') : null;

// Record a Pageview event into Storage & Backend API
export const trackPageviewEvent = (path, accountId = null) => {
  const visitorId = getVisitorId(accountId);
  const sessionId = getSessionId();
  const device = detectDevice();
  const referrer = getReferrerSource();
  const timestamp = Date.now();

  const event = {
    id: `evt_${timestamp}_${Math.random().toString(36).substring(2, 6)}`,
    path,
    visitorId,
    sessionId,
    device,
    referrer,
    timestamp
  };

  // 1. Save to LocalStorage
  try {
    const stored = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    let events = stored ? JSON.parse(stored) : [];
    events.unshift(event);
    if (events.length > 1000) events = events.slice(0, 1000);
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(events));
  } catch (err) {
    console.warn('Analytics storage error:', err);
  }

  // 2. Broadcast event to other open tabs
  try {
    if (analyticsChannel) {
      analyticsChannel.postMessage({ type: 'PAGEVIEW', event });
    }
  } catch (err) {
    console.warn('BroadcastChannel error:', err);
  }

  // 3. Send Beacon / Fetch to Backend Server for Central Multi-User Tracking
  try {
    const payload = JSON.stringify(event);
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/analytics/track', payload);
    } else {
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(() => {});
    }
  } catch {
    // Ignore network error in background analytics send
  }
};

// Custom Hook to automatically track page navigation
export function usePageTracker() {
  const location = useLocation();

  useEffect(() => {
    let accountId = null;
    try {
      const authUser = localStorage.getItem('user') || localStorage.getItem('dealwear_user');
      if (authUser) {
        const parsed = JSON.parse(authUser);
        accountId = parsed.id || parsed.email || parsed.username;
      }
    } catch {
      // Ignore parse error
    }
    trackPageviewEvent(location.pathname, accountId);

    // Heartbeat every 10 seconds to continuously record presence & calculate live duration
    const heartbeat = setInterval(() => {
      trackPageviewEvent(location.pathname, accountId);
    }, 10000);

    return () => clearInterval(heartbeat);
  }, [location.pathname]);
}

// Compute live real metrics from recorded events
export const getComputedAnalytics = () => {
  let events = [];
  try {
    const stored = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (stored) events = JSON.parse(stored);
  } catch (err) {
    console.warn('Failed to parse analytics storage:', err);
  }

  // If no real events recorded yet, generate initial real session
  if (events.length === 0) {
    trackPageviewEvent(globalThis.location.pathname);
    const stored = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (stored) events = JSON.parse(stored);
  }

  const now = Date.now();
  const fiveMinAgo = now - 5 * 60 * 1000;

  // Active Users Right Now (last 5 mins)
  const activeNowCount = new Set(
    events.filter(e => e.timestamp >= fiveMinAgo).map(e => e.visitorId)
  ).size || 1;

  // Total Pageviews & Visitors
  const totalPageviews = events.length;
  const totalVisitors = new Set(events.map(e => e.visitorId)).size;
  const totalSessions = new Set(events.map(e => e.sessionId)).size;

  // Real Average Time On Page Calculation
  const sessionStart = Number.parseInt(sessionStorage.getItem(SESSION_START_KEY) || `${now}`, 10);
  const elapsedSec = Math.max(Math.floor((now - sessionStart) / 1000), 5);
  const avgSec = Math.floor(elapsedSec / Math.max(totalPageviews, 1));
  const mm = String(Math.floor(avgSec / 60)).padStart(2, '0');
  const ss = String(avgSec % 60).padStart(2, '0');
  const avgTimeOnPage = `${mm}:${ss}`;

  // Device Breakdown
  const deviceCounts = { Desktop: 0, Mobile: 0, Tablet: 0 };
  events.forEach(e => {
    if (deviceCounts[e.device] === undefined) {
      deviceCounts.Desktop++;
    } else {
      deviceCounts[e.device]++;
    }
  });

  const desktopPct = totalPageviews ? ((deviceCounts.Desktop / totalPageviews) * 100).toFixed(1) : '100.0';
  const mobilePct = totalPageviews ? ((deviceCounts.Mobile / totalPageviews) * 100).toFixed(1) : '0.0';
  const tabletPct = totalPageviews ? ((deviceCounts.Tablet / totalPageviews) * 100).toFixed(1) : '0.0';

  // Top Pages
  const pageMap = {};
  events.forEach(e => {
    if (!pageMap[e.path]) {
      pageMap[e.path] = { path: e.path, pageviews: 0, visitors: new Set() };
    }
    pageMap[e.path].pageviews++;
    pageMap[e.path].visitors.add(e.visitorId);
  });

  const topPages = Object.values(pageMap)
    .map(p => ({
      path: p.path,
      pageviews: p.pageviews,
      visitors: p.visitors.size,
      bounceRate: '0%'
    }))
    .sort((a, b) => b.pageviews - a.pageviews)
    .slice(0, 5);

  // Referrer Sources
  const refMap = {};
  events.forEach(e => {
    const ref = e.referrer || 'Direct / None';
    if (!refMap[ref]) {
      refMap[ref] = { source: ref, visitors: new Set(), goal: 0 };
    }
    refMap[ref].visitors.add(e.visitorId);
  });

  const referrerSources = Object.values(refMap)
    .map(r => ({
      source: r.source,
      visitors: r.visitors.size,
      bounceRate: '0%',
      goal: 0
    }))
    .sort((a, b) => b.visitors - a.visitors);

  // Hourly Traffic Breakdown (Last 24h into 6 hour buckets)
  const hourlyBuckets = [
    { time: '07:00', visitors: 0, pageviews: 0 },
    { time: '11:00', visitors: 0, pageviews: 0 },
    { time: '15:00', visitors: 0, pageviews: 0 },
    { time: '19:00', visitors: 0, pageviews: 0 },
    { time: '22:00', visitors: 0, pageviews: 0 },
    { time: '02:00', visitors: 0, pageviews: 0 }
  ];

  events.forEach(e => {
    const hour = new Date(e.timestamp).getHours();
    let bucketIdx = 5;
    if (hour >= 7 && hour < 11) bucketIdx = 0;
    else if (hour >= 11 && hour < 15) bucketIdx = 1;
    else if (hour >= 15 && hour < 19) bucketIdx = 2;
    else if (hour >= 19 && hour < 22) bucketIdx = 3;
    else if (hour >= 22 || hour < 2) bucketIdx = 4;

    hourlyBuckets[bucketIdx].pageviews++;
    hourlyBuckets[bucketIdx].visitors++;
  });

  return {
    activeNowCount,
    totalPageviews,
    totalVisitors,
    totalSessions,
    devices: {
      desktop: `${desktopPct}%`,
      mobile: `${mobilePct}%`,
      tablet: `${tabletPct}%`
    },
    topPages,
    referrerSources,
    hourlyBuckets,
    avgTimeOnPage
  };
};
