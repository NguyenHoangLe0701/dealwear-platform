import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const CampaignContext = createContext(null);

export function CampaignProvider({ children }) {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/campaigns');
      setCampaigns(response.data || []);
    } catch (error) {
      console.error("Failed to fetch campaigns", error);
      toast.error("Không thể tải danh sách chiến dịch");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const addCampaign = useCallback(async (campaign) => {
    try {
      const response = await api.post('/campaigns', campaign);
      setCampaigns((prev) => [...prev, response.data]);
      toast.success("Tạo chiến dịch thành công!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi tạo chiến dịch");
    }
  }, []);

  const updateCampaign = useCallback(async (id, updates) => {
    try {
      const response = await api.put(`/campaigns/${id}`, updates);
      setCampaigns((prev) => prev.map((c) => (c.id === id ? response.data : c)));
      toast.success("Cập nhật chiến dịch thành công!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi cập nhật chiến dịch");
    }
  }, []);

  const deleteCampaign = useCallback(async (id) => {
    try {
      await api.delete(`/campaigns/${id}`);
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      toast.success("Đã xóa chiến dịch!");
    } catch (error) {
      toast.error("Lỗi xóa chiến dịch");
    }
  }, []);

  const toggleCampaignStatus = useCallback(async (id) => {
    try {
      const response = await api.patch(`/campaigns/${id}/status`);
      setCampaigns((prev) => prev.map((c) => (c.id === id ? response.data : c)));
      toast.success("Đã cập nhật trạng thái!");
    } catch (error) {
      toast.error("Lỗi cập nhật trạng thái");
    }
  }, []);

  const stats = useMemo(() => {
    const active = campaigns.filter((c) => c.status === 'active').length;
    const totalClicks = campaigns.reduce((s, c) => s + (Number(c.clicks) || 0), 0);
    const totalConversions = campaigns.reduce((s, c) => s + (Number(c.conversions) || 0), 0);
    const totalRevenue = campaigns.reduce((s, c) => s + (Number(c.revenue) || 0), 0);
    const totalBudget = campaigns.reduce((s, c) => s + (Number(c.budget) || 0), 0);
    const totalSpent = campaigns.reduce((s, c) => s + (Number(c.spent) || 0), 0);
    const totalCommission = campaigns.reduce((s, c) => s + (Number(c.commission) || 0), 0);
    const avgConversionRate = totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(1) : '0';
    return { active, total: campaigns.length, totalClicks, totalConversions, totalRevenue, totalBudget, totalSpent, totalCommission, avgConversionRate };
  }, [campaigns]);

  const value = useMemo(() => ({
    campaigns,
    stats,
    loading,
    addCampaign,
    updateCampaign,
    deleteCampaign,
    toggleCampaignStatus,
    refreshCampaigns: fetchCampaigns
  }), [campaigns, stats, loading, addCampaign, updateCampaign, deleteCampaign, toggleCampaignStatus, fetchCampaigns]);

  return (
    <CampaignContext.Provider value={value}>
      {children}
    </CampaignContext.Provider>
  );
}

CampaignProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useCampaigns() {
  const ctx = useContext(CampaignContext);
  if (!ctx) throw new Error('useCampaigns must be used within CampaignProvider');
  return ctx;
}
