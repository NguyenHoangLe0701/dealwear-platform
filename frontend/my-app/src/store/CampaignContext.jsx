/**
 * CampaignContext — Full CRUD state management for marketing campaigns.
 * Features: create/edit/delete campaigns, link products, track metrics.
 * Persists to localStorage. Ready to swap to REST API.
 */
import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { mockCampaigns as initialCampaigns } from '../constants/dashboardData';

const CampaignContext = createContext(null);
const STORAGE_KEY = 'dealwear_campaigns';

// Enrich initial data with full fields
const enrichedInitial = initialCampaigns.map((c, i) => ({
  ...c,
  status: 'active',
  budget: [5000000, 3000000, 0, 1500000][i] || 0,
  spent: [3200000, 1800000, 0, 800000][i] || 0,
  revenue: [12500000, 8900000, 25000000, 1200000][i] || 0,
  startDate: ['2026-04-01', '2026-04-05', '2026-03-15', '2026-04-10'][i] || '2026-04-01',
  endDate: ['2026-04-30', '2026-05-31', '2026-06-30', '2026-04-30'][i] || '2026-04-30',
  description: [
    'Chiến dịch review sản phẩm trên TikTok, hợp tác với KOL nhỏ để tăng awareness.',
    'Chạy quảng cáo Facebook Ads nhắm mục tiêu khách hàng 18-35 tuổi, quan tâm thời trang.',
    'SEO blog bài viết "Top giày sneakers tốt nhất 2026" — traffic tự nhiên, không tốn ads.',
    'Chia sẻ link affiliate trong các nhóm Zalo chuyên deal thời trang.',
  ][i] || '',
  targetConversions: [500, 300, 1000, 100][i] || 100,
  linkedProducts: [[1, 5, 8], [2, 9], [5, 1, 11], [1, 8]][i] || [],
  platform: c.type || 'Website',
  conversionRate: c.conversions > 0 && c.clicks > 0 ? ((c.conversions / c.clicks) * 100).toFixed(1) : '0',
  createdAt: '2026-04-01T08:00:00Z',
}));

function isSlugName(name = '') {
  return /^[a-z][a-z0-9_]*$/.test(name);
}

function loadCampaigns() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const hasStaleData = parsed.some((c) => isSlugName(c.name));
        if (hasStaleData) {
          localStorage.removeItem(STORAGE_KEY);
          return [...enrichedInitial];
        }
        return parsed;
      }
    }
  } catch { /* ignore */ }
  return [...enrichedInitial];
}

function saveCampaigns(campaigns) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));
}

export function CampaignProvider({ children }) {
  const [campaigns, setCampaigns] = useState(loadCampaigns);

  const updateCampaigns = useCallback((updater) => {
    setCampaigns((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveCampaigns(next);
      return next;
    });
  }, []);

  const addCampaign = useCallback((campaign) => {
    updateCampaigns((prev) => {
      const maxId = prev.reduce((max, c) => Math.max(max, c.id), 0);
      return [...prev, {
        ...campaign,
        id: maxId + 1,
        clicks: 0,
        conversions: 0,
        revenue: 0,
        commission: 0,
        spent: 0,
        conversionRate: '0',
        createdAt: new Date().toISOString(),
      }];
    });
  }, [updateCampaigns]);

  const updateCampaign = useCallback((id, updates) => {
    updateCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c))
    );
  }, [updateCampaigns]);

  const deleteCampaign = useCallback((id) => {
    updateCampaigns((prev) => prev.filter((c) => c.id !== id));
  }, [updateCampaigns]);

  const toggleCampaignStatus = useCallback((id) => {
    updateCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        let newStatus = c.status;
        if (c.status === 'active') newStatus = 'paused';
        else if (c.status === 'paused') newStatus = 'active';
        return { ...c, status: newStatus };
      })
    );
  }, [updateCampaigns]);

  const stats = useMemo(() => {
    const active = campaigns.filter((c) => c.status === 'active').length;
    const totalClicks = campaigns.reduce((s, c) => s + (c.clicks || 0), 0);
    const totalConversions = campaigns.reduce((s, c) => s + (c.conversions || 0), 0);
    const totalRevenue = campaigns.reduce((s, c) => s + (c.revenue || 0), 0);
    const totalBudget = campaigns.reduce((s, c) => s + (c.budget || 0), 0);
    const totalSpent = campaigns.reduce((s, c) => s + (c.spent || 0), 0);
    const totalCommission = campaigns.reduce((s, c) => s + (c.commission || 0), 0);
    const avgConversionRate = totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(1) : '0';
    return { active, total: campaigns.length, totalClicks, totalConversions, totalRevenue, totalBudget, totalSpent, totalCommission, avgConversionRate };
  }, [campaigns]);

  const value = useMemo(() => ({
    campaigns,
    stats,
    addCampaign,
    updateCampaign,
    deleteCampaign,
    toggleCampaignStatus,
  }), [campaigns, stats, addCampaign, updateCampaign, deleteCampaign, toggleCampaignStatus]);

  return (
    <CampaignContext.Provider value={value}>
      {children}
    </CampaignContext.Provider>
  );
}

CampaignProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export function useCampaigns() {
  const ctx = useContext(CampaignContext);
  if (!ctx) throw new Error('useCampaigns must be used within CampaignProvider');
  return ctx;
}
