import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const CampaignContext = createContext(null);

const apiFetchCampaigns = async () => {
  try {
    const response = await api.get('/campaigns');
    return { success: true, data: response.data || [] };
  } catch (error) {
    console.error("Failed to fetch campaigns", error);
    return { success: false };
  }
};

const apiAddCampaign = async (campaign) => {
  try {
    const response = await api.post('/campaigns', campaign);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || "Lỗi tạo chiến dịch" };
  }
};

const apiUpdateCampaign = async (id, updates) => {
  try {
    const response = await api.put(`/campaigns/${id}`, updates);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || "Lỗi cập nhật chiến dịch" };
  }
};

const apiDeleteCampaign = async (id) => {
  try {
    await api.delete(`/campaigns/${id}`);
    return { success: true };
  } catch {
    return { success: false, message: "Lỗi xóa chiến dịch" };
  }
};

const apiToggleCampaignStatus = async (id) => {
  try {
    const response = await api.patch(`/campaigns/${id}/status`);
    return { success: true, data: response.data };
  } catch {
    return { success: false, message: "Lỗi cập nhật trạng thái" };
  }
};

export function CampaignProvider({ children }) {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    const res = await apiFetchCampaigns();
    if (res.success) {
      setCampaigns(res.data);
    } else {
      toast.error("Không thể tải danh sách chiến dịch");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    apiFetchCampaigns().then((res) => {
      if (!active) return;
      if (res.success) {
        setCampaigns(res.data);
      } else {
        toast.error("Không thể tải danh sách chiến dịch");
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const addCampaign = useCallback(async (campaign) => {
    const res = await apiAddCampaign(campaign);
    if (res.success) {
      setCampaigns((prev) => [...prev, res.data]);
      toast.success("Tạo chiến dịch thành công!");
    } else {
      toast.error(res.message);
    }
  }, []);

  const updateCampaign = useCallback(async (id, updates) => {
    const res = await apiUpdateCampaign(id, updates);
    if (res.success) {
      setCampaigns((prev) => prev.map((c) => (c.id === id ? res.data : c)));
      toast.success("Cập nhật chiến dịch thành công!");
    } else {
      toast.error(res.message);
    }
  }, []);

  const deleteCampaign = useCallback(async (id) => {
    const res = await apiDeleteCampaign(id);
    if (res.success) {
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      toast.success("Đã xóa chiến dịch!");
    } else {
      toast.error(res.message);
    }
  }, []);

  const toggleCampaignStatus = useCallback(async (id) => {
    const res = await apiToggleCampaignStatus(id);
    if (res.success) {
      setCampaigns((prev) => prev.map((c) => (c.id === id ? res.data : c)));
      toast.success("Đã cập nhật trạng thái!");
    } else {
      toast.error(res.message);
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

// eslint-disable-next-line react-refresh/only-export-components
export function useCampaigns() {
  const ctx = useContext(CampaignContext);
  if (!ctx) throw new Error('useCampaigns must be used within CampaignProvider');
  return ctx;
}
