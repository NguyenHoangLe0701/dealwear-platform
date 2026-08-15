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
export const trackPageviewEvent = (path, accountId = null, eventType = 'page_view') => {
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
    timestamp,
    eventType
  };

  // 1. Save to LocalStorage (only for page_view)
  if (eventType === 'page_view') {
    try {
      const stored = localStorage.getItem(ANALYTICS_STORAGE_KEY);
      let events = stored ? JSON.parse(stored) : [];
      events.unshift(event);
      if (events.length > 1000) events = events.slice(0, 1000);
      localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(events));
    } catch (err) {
      console.warn('Analytics storage error:', err);
    }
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
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/v1/analytics/track', blob);
    } else {
      fetch('/api/v1/analytics/track', {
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
    trackPageviewEvent(location.pathname, accountId, 'page_view');

    // Heartbeat every 60 seconds for presence tracking
    const heartbeat = setInterval(() => {
      trackPageviewEvent(location.pathname, accountId, 'heartbeat');
    }, 60000);

    return () => clearInterval(heartbeat);
  }, [location.pathname]);
}

/**
 * Fetch computed analytics from Backend API (Redis-backed, production-grade).
 * Falls back to empty defaults if API is unreachable.
 */
const EMPTY_STATS = {
  activeNowCount: 0,
  totalPageviews: 0,
  totalVisitors: 0,
  totalSessions: 0,
  devices: { desktop: '0.0%', mobile: '0.0%', tablet: '0.0%' },
  topPages: [],
  referrerSources: [],
  hourlyBuckets: [
    { time: '07:00', visitors: 0, pageviews: 0 },
    { time: '11:00', visitors: 0, pageviews: 0 },
    { time: '15:00', visitors: 0, pageviews: 0 },
    { time: '19:00', visitors: 0, pageviews: 0 },
    { time: '22:00', visitors: 0, pageviews: 0 },
    { time: '02:00', visitors: 0, pageviews: 0 }
  ],
  avgTimeOnPage: '00:00'
};

let _cachedStats = { ...EMPTY_STATS };
let _lastFetchTs = 0;
const FETCH_COOLDOWN_MS = 5000; // Don't fetch more than once every 5 seconds

/**
 * Returns the latest analytics stats.
 * Triggers a background fetch from the backend API if data is stale.
 * Always returns synchronously with cached data (non-blocking for UI).
 */
export const getComputedAnalytics = () => {
  const now = Date.now();
  if (now - _lastFetchTs > FETCH_COOLDOWN_MS) {
    _lastFetchTs = now;
    fetch('/api/v1/analytics/stats')
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(data => {
        if (data && typeof data === 'object') {
          _cachedStats = { ...EMPTY_STATS, ...data };
        }
      })
      .catch(() => {
        // API unreachable — keep showing cached or empty stats
      });
  }
  return _cachedStats;
};
