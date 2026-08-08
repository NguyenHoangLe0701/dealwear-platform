import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
const MotionDiv = motion.div;
const MotionInput = motion.input;
import {
  X, Send, Shield, Mail, Target, Megaphone,
  Trash2, Image, Search, Loader2, Box, Users, UserCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import api from '../../../services/api';

const channelLabel = {
  all: 'Tất cả kênh',
  push: 'Push (App)',
  email: 'Email',
};

export default function NotificationComposerModal({ isOpen, onClose }) {
  const [sending, setSending] = useState(false);

  // Composer State
  const [notiType, setNotiType] = useState('system'); // 'system' | 'campaign'
  const [targetAudience, setTargetAudience] = useState('all'); // 'all' | 'specific'
  const [specificEmails, setSpecificEmails] = useState('');
  const [bulkChannel, setBulkChannel] = useState('all'); // For system noti
  const [subject, setSubject] = useState('');
  const [bulkMessage, setBulkMessage] = useState('');

  // Campaign Specific State
  const [campaignUrl, setCampaignUrl] = useState('');
  const [campaignProducts, setCampaignProducts] = useState([]);

  const [activeCampaigns, setActiveCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [hasFetchedCampaigns, setHasFetchedCampaigns] = useState(false);

  const [userCount, setUserCount] = useState(0);

  // Product Picker State
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const fetchUserCount = async () => {
      try {
        const res = await api.get('/users', { params: { page: 0, size: 1 } });
        if (res.data?.totalElements !== undefined) {
          setUserCount(res.data.totalElements);
        }
      } catch (err) {
        console.error('Lỗi khi lấy số lượng user:', err);
      }
    };
    fetchUserCount();
  }, [isOpen]);

  useEffect(() => {
    if (notiType === 'campaign' && isOpen && !hasFetchedCampaigns) {
      setLoadingCampaigns(true);
      api.get('/campaigns').then(res => {
        let list = res.data?.data || res.data?.content || res.data || [];
        if (!Array.isArray(list)) list = [];
        setActiveCampaigns(list.filter(c => c.status === 'active'));
      }).catch(err => {
        console.error('Lỗi tải chiến dịch:', err);
      }).finally(() => {
        setLoadingCampaigns(false);
        setHasFetchedCampaigns(true);
      });
    }
  }, [notiType, isOpen, hasFetchedCampaigns]);

  // Reset state when closed
  useEffect(() => {
    let timer;
    if (!isOpen) {
      timer = setTimeout(() => {
        setNotiType('system');
        setTargetAudience('all');
        setSpecificEmails('');
        setBulkChannel('all');
        setSubject('');
        setBulkMessage('');
        setCampaignUrl('');
        setCampaignProducts([]);
        setSelectedCampaignId('');
        setHasFetchedCampaigns(false);
      }, 300);
    }
    return () => clearTimeout(timer);
  }, [isOpen]);

  const validateInputs = () => {
    if (notiType === 'system' || notiType === 'product') {
      if (!subject.trim() || !bulkMessage.trim()) {
        toast.error('Vui lòng nhập đầy đủ tiêu đề và nội dung!');
        return false;
      }
    } else if (!selectedCampaignId) {
      toast.error('Vui lòng chọn một chiến dịch đang chạy!');
      return false;
    }

    if (notiType === 'campaign' && campaignUrl.trim() && !/^(https?:\/\/)/i.test(campaignUrl.trim())) {
      toast.error('Bảo mật: Link Chiến Dịch phải bắt đầu bằng http:// hoặc https://');
      return false;
    }
    return true;
  };

  const getRecipients = async () => {
    if (targetAudience === 'all') {
      const userRes = await api.get('/users', { params: { size: 5000 } });
      const activeUsers = (userRes.data?.data || []).filter(u => {
        if (u.deletedAt) return false;
        const s = (u.status || '').toUpperCase();
        return s !== 'DELETED' && s !== 'SUSPENDED' && s !== 'BANNED';
      });
      return activeUsers.map(u => ({ userId: String(u.id), email: u.email }));
    } 
    
    const emails = specificEmails.split(',').map(e => e.trim()).filter(Boolean);
    if (emails.length === 0) {
      toast.error('Vui lòng nhập ít nhất 1 email hợp lệ.');
      return null;
    }

    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    const invalidEmails = emails.filter(e => !emailRegex.test(e));
    if (invalidEmails.length > 0) {
      toast.error(`Bảo mật: Phát hiện ${invalidEmails.length} email sai định dạng. Hãy kiểm tra lại.`);
      return null;
    }

    return emails.map((email, i) => ({ userId: `specific-${i}`, email }));
  };

  const executeSystemOrProductSend = async (recipients) => {
    const validProducts = notiType === 'product' ? campaignProducts.filter(p => p.name.trim() && p.affiliateUrl.trim()) : [];
    if (notiType === 'product' && validProducts.length === 0) {
      toast.error('Vui lòng chọn ít nhất 1 sản phẩm từ hệ thống!');
      return false;
    }

    const requests = [];
    if (bulkChannel === 'push' || bulkChannel === 'all') {
      requests.push(api.post('/admin/notifications/send', {
        eventId: `BULK-PUSH-${Date.now()}`,
        recipient: targetAudience === 'all' ? 'ALL_USERS' : 'SPECIFIC_USERS',
        type: notiType === 'system' ? 'SYSTEM' : 'PROMOTION',
        subject,
        message: bulkMessage,
        metadata: { channel: bulkChannel, products: validProducts }
      }));
    }
    if ((bulkChannel === 'email' || bulkChannel === 'all') && recipients.length > 0) {
      requests.push(api.post('/admin/notifications/campaign', {
        subject, message: bulkMessage, campaignUrl: 'https://dealwear.vn',
        products: validProducts.length > 0 ? validProducts : [{ name: 'DealWear', description: 'Thông báo hệ thống', imageUrl: 'https://dealwear.vn/logo.png', affiliateUrl: 'https://dealwear.vn' }],
        recipients
      }));
    }
    await Promise.all(requests);
    return true;
  };

  const executeCampaignSend = async (recipients) => {
    const selectedCampaign = activeCampaigns.find(c => String(c.id) === String(selectedCampaignId));
    if (recipients.length === 0) {
      toast.error('Không tìm thấy người nhận hợp lệ.');
      return false;
    }
    await api.post('/admin/notifications/campaign', {
      subject: selectedCampaign?.name || 'Chiến dịch Khuyến mãi',
      message: selectedCampaign?.description || 'Tham gia chiến dịch cùng chúng tôi.',
      campaignUrl: selectedCampaign?.url || 'https://dealwear.vn',
      products: [], 
      recipients,
      campaignId: selectedCampaignId
    });
    return true;
  };

  const handleBulkSend = async () => {
    if (!validateInputs()) return;
    setSending(true);
    try {
      const recipients = await getRecipients();
      if (!recipients) {
        setSending(false); 
        return;
      }
      
      const success = (notiType === 'system' || notiType === 'product') 
        ? await executeSystemOrProductSend(recipients)
        : await executeCampaignSend(recipients);

      if (success) {
        toast.success('Đã gửi thông báo/chiến dịch thành công!');
        onClose();
      }
      setSending(false);
    } catch (error) {
      console.error('Lỗi khi gửi:', error);
      toast.error('Gửi thất bại. Vui lòng kiểm tra lại thông tin.');
      setSending(false);
    }
  };

  const removeProduct = (idx) => {
    const newP = [...campaignProducts];
    newP.splice(idx, 1);
    setCampaignProducts(newP);
  };

  const handleSearchProducts = async (query = searchQuery) => {
    setIsSearching(true);
    try {
      // Load latest products if no query, else search.
      const res = await api.get('/affiliates/products/paged', { params: { search: query, page: 0, size: 20, sort: 'createdAt,desc' } });

      let items = [];
      const responseData = res.data;
      if (responseData?.data?.content) items = responseData.data.content;
      else if (responseData?.content) items = responseData.content;
      else if (Array.isArray(responseData?.data)) items = responseData.data;
      else if (Array.isArray(responseData)) items = responseData;
      else if (Array.isArray(responseData?.data?.data)) items = responseData.data.data;

      setSearchResults(items);
      setIsSearching(false);
    } catch (err) {
      console.error('Lỗi tìm kiếm sản phẩm:', err);
      toast.error('Lỗi khi tải danh sách sản phẩm');
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (showProductPicker && searchResults.length === 0) {
      handleSearchProducts('');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showProductPicker]);

  const handleSelectProduct = (p) => {
    if (campaignProducts.some(existing => existing.productId === p.id)) {
      toast.error('Sản phẩm này đã được chọn!');
      return;
    }
    const prodToAdd = {
      productId: p.id,
      name: p.name || '',
      description: p.description || '',
      imageUrl: p.images?.[0] || p.imageUrl || '',
      affiliateUrl: p.affiliateUrl || `https://dealwear.vn/product/${p.id}`
    };
    setCampaignProducts([...campaignProducts, prodToAdd]);
    toast.success('Đã thêm sản phẩm: ' + p.name);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
        <MotionDiv
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", duration: 0.5, bounce: 0 }}
          className="bg-surface-800 w-full max-w-6xl rounded-2xl border border-surface-700/50 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        >
          {/* Product Picker Overlay */}
          <AnimatePresence>
            {showProductPicker && (
              <MotionDiv
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
              >
                <div className="bg-surface-800 border border-surface-700 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-full h-[600px] overflow-hidden">
                  <div className="flex items-center justify-between p-5 border-b border-surface-700 bg-surface-900/50">
                    <h3 className="font-bold text-surface-100 flex items-center gap-2 text-lg"><Search className="w-5 h-5 text-brand-500" /> Chọn Sản Phẩm Từ Hệ Thống</h3>
                    <button type="button" onClick={() => setShowProductPicker(false)} className="text-surface-400 hover:text-surface-100 hover:bg-surface-700 p-2 rounded-xl transition"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="p-5 border-b border-surface-700 flex gap-3 bg-surface-800">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Nhập mã hoặc tên sản phẩm để tìm kiếm..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearchProducts(searchQuery)}
                      className="flex-1 bg-surface-900 border border-surface-600 rounded-xl p-3 text-sm text-surface-100 placeholder:text-surface-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
                    />
                    <Button variant="primary" onClick={() => handleSearchProducts(searchQuery)} disabled={isSearching} className="px-6 rounded-xl shadow-md shadow-brand-500/20">
                      {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Tìm kiếm'}
                    </Button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5 custom-scrollbar space-y-3 bg-surface-900/30">
                    {searchResults.map(p => (
                      <button type="button" key={p.id} onClick={() => handleSelectProduct(p)} className="flex w-full text-left gap-4 p-3 bg-surface-800 rounded-xl border border-surface-700 hover:border-brand-500 hover:shadow-md cursor-pointer transition items-center group">
                        <img src={p.images?.[0] || p.imageUrl || 'https://placehold.co/150'} alt={p.name} className="w-16 h-16 rounded-lg object-cover bg-surface-900 border border-surface-600" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm text-surface-100 group-hover:text-brand-600 transition truncate">{p.name}</h4>
                          <p className="text-xs text-surface-400 truncate mt-1">{p.description || 'Không có mô tả'}</p>
                          <div className="text-brand-500 font-bold text-xs mt-1">
                            {p.price?.toLocaleString()} đ
                          </div>
                        </div>
                        <div className="pr-4 opacity-0 group-hover:opacity-100 transition">
                          <div className="px-3 py-1.5 bg-brand-50 text-brand-600 text-xs font-bold rounded-lg border border-brand-100">
                            Chọn
                          </div>
                        </div>
                      </button>
                    ))}
                    {searchResults.length === 0 && !isSearching && (
                      <div className="text-center text-surface-500 py-16 flex flex-col items-center">
                        <div className="p-4 bg-surface-900 rounded-full mb-3 border border-surface-700">
                          <Search className="w-8 h-8 text-surface-400" />
                        </div>
                        <p className="text-sm font-medium text-surface-200">Không tìm thấy sản phẩm nào</p>
                        <p className="text-[12px] mt-1 text-surface-400">Vui lòng thử lại với từ khóa khác</p>
                      </div>
                    )}
                    {isSearching && searchResults.length === 0 && (
                      <div className="flex justify-center items-center py-16">
                        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
                      </div>
                    )}
                  </div>
                </div>
              </MotionDiv>
            )}
          </AnimatePresence>

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-surface-700/50 bg-surface-800/80 sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-brand-500/10 rounded-xl border border-brand-500/20">
                <Megaphone className="w-6 h-6 text-brand-400 shrink-0" />
              </div>
              <div>
                <h3 className="font-bold text-surface-100 text-lg">Soạn Thông báo & Chiến dịch</h3>
                <p className="text-[12px] text-surface-400 mt-0.5">Tạo và phát hành thông điệp đến cộng đồng DealWear</p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="p-2 text-surface-400 hover:text-white hover:bg-surface-700 rounded-xl transition">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
            {/* Left: Editor */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar lg:border-r lg:border-surface-700/50">

              {/* Type Switcher */}
              <div className="flex bg-surface-900 p-1.5 rounded-xl border border-surface-700">
                <button type="button" onClick={() => setNotiType('system')}
                  className={`flex-1 py-2.5 rounded-lg text-[13px] font-bold transition flex items-center justify-center gap-1.5 ${notiType === 'system' ? 'bg-surface-700 text-white shadow-md' : 'text-surface-400 hover:text-surface-200'}`}>
                  <Shield className="w-4 h-4" /> Hệ thống
                </button>
                <button type="button" onClick={() => setNotiType('product')}
                  className={`flex-1 py-2.5 rounded-lg text-[13px] font-bold transition flex items-center justify-center gap-1.5 ${notiType === 'product' ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20' : 'text-surface-400 hover:text-surface-200'}`}>
                  <Box className="w-4 h-4" /> TB Sản phẩm
                </button>
                <button type="button" onClick={() => setNotiType('campaign')}
                  className={`flex-1 py-2.5 rounded-lg text-[13px] font-bold transition flex items-center justify-center gap-1.5 ${notiType === 'campaign' ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' : 'text-surface-400 hover:text-surface-200'}`}>
                  <Mail className="w-4 h-4" /> Chiến dịch
                </button>
              </div>

              {/* Target & Content */}
              <div className="space-y-6">
                {/* Target Audience */}
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-surface-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" /> Đối tượng nhận
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                    <button
                      type="button"
                      onClick={() => setTargetAudience('all')}
                      className={`flex items-center justify-between p-3.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                        targetAudience === 'all'
                          ? 'bg-brand-500/10 border-brand-500 text-white font-bold ring-1 ring-brand-500/30'
                          : 'bg-surface-900/40 border-surface-700/60 text-surface-200 hover:border-surface-500 hover:bg-surface-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Users className={`w-4 h-4 ${targetAudience === 'all' ? 'text-brand-400' : 'text-surface-400'}`} />
                        <span>Tất cả <span className="text-xs opacity-70 font-normal">({userCount.toLocaleString()} user)</span></span>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                        targetAudience === 'all' ? 'border-brand-500 bg-brand-500' : 'border-surface-600 bg-surface-800'
                      }`}>
                        {targetAudience === 'all' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTargetAudience('specific')}
                      className={`flex items-center justify-between p-3.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                        targetAudience === 'specific'
                          ? 'bg-brand-500/10 border-brand-500 text-white font-bold ring-1 ring-brand-500/30'
                          : 'bg-surface-900/40 border-surface-700/60 text-surface-200 hover:border-surface-500 hover:bg-surface-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <UserCheck className={`w-4 h-4 ${targetAudience === 'specific' ? 'text-brand-400' : 'text-surface-400'}`} />
                        <span>Cá nhân / Nhóm</span>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                        targetAudience === 'specific' ? 'border-brand-500 bg-brand-500' : 'border-surface-600 bg-surface-800'
                      }`}>
                        {targetAudience === 'specific' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  </div>
                  <AnimatePresence>
                    {targetAudience === 'specific' && (
                      <MotionInput
                        initial={{ opacity: 0, scaleY: 0, transformOrigin: "top" }}
                        animate={{ opacity: 1, scaleY: 1 }}
                        exit={{ opacity: 0, scaleY: 0 }}
                        type="text"
                        value={specificEmails}
                        onChange={(e) => setSpecificEmails(e.target.value)}
                        placeholder="Nhập các email, cách nhau bằng dấu phẩy..."
                        className="w-full rounded-xl border border-surface-600 bg-surface-900/80 text-sm text-surface-100 p-3 focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition outline-none placeholder:text-surface-500 mt-2"
                      />
                    )}
                  </AnimatePresence>
                </div>

                {/* Channel */}
                {(notiType === 'system' || notiType === 'product') && (
                  <div>
                    <span className="text-[11px] font-bold text-surface-400 mb-2 block uppercase tracking-wider">Kênh gửi</span>
                    <div className="flex flex-wrap gap-2.5">
                      {Object.entries(channelLabel).map(([key, label]) => {
                        const isSelected = bulkChannel === key;
                        return (
                          <button
                            type="button"
                            key={key}
                            onClick={() => setBulkChannel(key)}
                            className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                              isSelected
                                ? 'bg-brand-500/10 border-brand-500 text-white shadow-sm ring-1 ring-brand-500/30'
                                : 'bg-surface-900/40 border-surface-700/60 text-surface-300 hover:border-surface-500 hover:bg-surface-800/60'
                            }`}
                          >
                            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${
                              isSelected ? 'border-brand-500 bg-brand-500' : 'border-surface-600 bg-surface-800'
                            }`}>
                              {isSelected && <div className="w-1 h-1 rounded-full bg-white" />}
                            </div>
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Subject & Message OR Campaign Selector */}
                {(notiType === 'system' || notiType === 'product') ? (
                  <>
                    {/* Subject */}
                    <div>
                      <label htmlFor="subject-input" className="text-[11px] font-bold text-surface-400 mb-2 block uppercase tracking-wider">Tiêu đề *</label>
                      <input
                        id="subject-input"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Ví dụ: 🔥 Siêu sale Shopee 9.9 đã bắt đầu!"
                        className="w-full rounded-xl border border-surface-600 bg-surface-900/80 text-sm text-surface-100 p-3 focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition outline-none placeholder:text-surface-500"
                      />
                    </div>

                    {/* Message */}
                    <div>
                      <label htmlFor="message-input" className="text-[11px] font-bold text-surface-400 mb-2 block uppercase tracking-wider">Nội dung *</label>
                      <textarea
                        id="message-input"
                        rows={5}
                        value={bulkMessage}
                        onChange={(e) => setBulkMessage(e.target.value)}
                        placeholder="Nhập thông điệp gửi đến người dùng..."
                        className="w-full rounded-xl border border-surface-600 bg-surface-900/80 text-sm text-surface-100 p-3 focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition outline-none resize-none placeholder:text-surface-500 custom-scrollbar"
                      />
                    </div>

                    {/* Product Picker for Product Notification */}
                    {notiType === 'product' && (
                      <div className="space-y-6 pt-2">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[11px] font-bold text-brand-400 uppercase tracking-wider flex items-center gap-1.5">
                              Sản phẩm Nổi bật (Tuỳ chọn)
                            </span>
                            <button type="button" onClick={() => setShowProductPicker(true)} className="text-xs font-bold text-white flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 px-3 py-1.5 rounded-lg border border-transparent shadow-md shadow-brand-500/20 transition">
                              <Search className="w-3.5 h-3.5" /> Chọn từ hệ thống
                            </button>
                          </div>

                          {campaignProducts.length === 0 ? (
                            <div className="bg-surface-900/50 border border-dashed border-surface-600 rounded-xl p-8 text-center flex flex-col items-center justify-center">
                              <Image className="w-8 h-8 text-surface-500 mb-2 opacity-50" />
                              <p className="text-sm text-surface-400">Chưa có sản phẩm nào được chọn.</p>
                              <p className="text-[11px] text-surface-500 mt-1">Vui lòng nhấp vào nút <span className="font-bold text-brand-400">"Chọn từ hệ thống"</span> để thêm.</p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {campaignProducts.map((prod, idx) => (
                                <div key={prod.productId || idx} className="flex gap-3 bg-surface-900/50 p-3 rounded-xl border border-surface-700 relative group items-center">
                                  <img src={prod.imageUrl || 'https://placehold.co/150'} alt="" className="w-12 h-12 rounded-lg object-cover bg-surface-800 border border-surface-600" />
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-bold text-sm text-surface-100 truncate">{prod.name}</h4>
                                    <p className="text-[11px] text-surface-400 truncate mt-0.5">{prod.affiliateUrl}</p>
                                  </div>
                                  <button type="button" onClick={() => removeProduct(idx)} className="p-2 text-surface-500 hover:text-red-400 hover:bg-surface-800 rounded-lg transition opacity-0 group-hover:opacity-100 focus:opacity-100">
                                    <Trash2 className="w-5 h-5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {/* Campaign Selector Only */}
                    <div>
                      <label className="text-[11px] font-bold text-brand-400 mb-2 block uppercase tracking-wider">Chọn Chiến Dịch Đang Chạy *</label>
                      {loadingCampaigns ? (
                        <div className="flex items-center gap-3 p-4 bg-surface-900 border border-surface-700/60 rounded-2xl">
                          <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
                          <span className="text-surface-200 text-sm">Đang tải danh sách chiến dịch...</span>
                        </div>
                      ) : activeCampaigns.length === 0 ? (
                        <div className="bg-surface-900/60 border border-dashed border-surface-700 rounded-2xl p-6 text-center flex flex-col items-center">
                          <div className="w-12 h-12 bg-brand-500/10 rounded-2xl flex items-center justify-center mb-3 border border-brand-500/20">
                            <Megaphone className="w-6 h-6 text-brand-400" />
                          </div>
                          <h4 className="text-sm font-bold text-surface-200">Chưa có chiến dịch nào đang chạy</h4>
                          <p className="text-xs text-surface-400 mt-1 max-w-xs">Tạo chiến dịch mới trong mục Quản lý Chiến dịch để bắt đầu gửi thông báo truyền thông.</p>
                          <a
                            href="/admin/campaigns"
                            className="mt-4 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-500/20 transition flex items-center gap-1.5"
                          >
                            + Tạo Chiến Dịch Mới
                          </a>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 gap-2.5 max-h-[280px] overflow-y-auto custom-scrollbar pr-1">
                            {activeCampaigns.map(c => {
                              const isSelected = String(c.id) === String(selectedCampaignId);
                              return (
                                <button
                                  type="button"
                                  key={c.id}
                                  onClick={() => {
                                    const newId = String(c.id);
                                    if (selectedCampaignId === newId) {
                                      setSelectedCampaignId('');
                                      setSubject('');
                                      setBulkMessage('');
                                      setCampaignUrl('');
                                      setCampaignProducts([]);
                                      return;
                                    }
                                    setSelectedCampaignId(newId);
                                    setSubject(c.name || '');
                                    setBulkMessage(c.description || '');
                                    setCampaignUrl(c.url || 'https://dealwear.vn');
                                    setCampaignProducts([]);

                                    if (c.linkedProducts?.length > 0) {
                                      const previewIds = c.linkedProducts.slice(0, 4);
                                      Promise.all(previewIds.map(pid => api.get(`/affiliates/products/${pid}`)))
                                        .then(results => {
                                          const loadedProds = results.map(res => {
                                            const p = res.data?.data || res.data;
                                            if (!p) return null;
                                            return {
                                              productId: p.id,
                                              name: p.name || '',
                                              description: p.description || '',
                                              imageUrl: p.images?.[0] || p.imageUrl || '',
                                              affiliateUrl: p.affiliateUrl || `https://dealwear.vn/product/${p.id}`
                                            };
                                          }).filter(Boolean);
                                          setCampaignProducts(loadedProds);
                                        })
                                        .catch(err => console.error('Lỗi khi tải sản phẩm chiến dịch:', err));
                                    }
                                  }}
                                  className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                    isSelected
                                      ? 'bg-brand-500/10 border-brand-500 text-white shadow-md shadow-brand-500/10 ring-1 ring-brand-500/30'
                                      : 'bg-surface-900/60 border-surface-700/70 text-surface-200 hover:border-surface-600 hover:bg-surface-800/80'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? 'bg-brand-500 text-white' : 'bg-surface-800 text-surface-400'}`}>
                                      <Megaphone className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                      <h5 className="font-bold text-sm truncate">{c.name}</h5>
                                      <p className="text-xs text-surface-400 truncate mt-0.5">{c.description || 'Không có mô tả'}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0 ml-3">
                                    {c.linkedProducts?.length > 0 && (
                                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-surface-800 text-brand-400 border border-surface-700">
                                        {c.linkedProducts.length} SP
                                      </span>
                                    )}
                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'bg-brand-500 border-brand-500 text-white' : 'border-surface-600 bg-surface-800'}`}>
                                      {isSelected && <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {selectedCampaignId && (
                        <div className="mt-5 p-4 bg-brand-500/10 border border-brand-500/20 rounded-2xl">
                          <h4 className="text-brand-400 font-bold text-xs uppercase tracking-wider mb-1.5">Thông tin xem trước chiến dịch:</h4>
                          <p className="text-surface-100 text-sm font-bold">{subject}</p>
                          <p className="text-surface-400 text-xs mt-1 line-clamp-2">{bulkMessage}</p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right: Live Preview - MJML Email Mockup */}
            <div className="hidden lg:flex flex-col w-[450px] xl:w-[550px] bg-slate-50 border-l border-surface-700/50 relative overflow-hidden">
              {/* Header inside the mockup container to match email bg */}
              <div className="bg-slate-900 px-6 py-5 flex justify-center shrink-0">
                <div className="text-white font-black text-2xl tracking-wider uppercase">DEALWEAR</div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-5 pb-10">
                <div className="max-w-[500px] mx-auto">
                  <div className="bg-white rounded-xl shadow-sm p-6 mb-4">
                    <div className="text-center text-blue-500 text-[11px] font-bold tracking-[0.15em] uppercase mb-3">
                      HOT DEALS TUẦN NÀY
                    </div>
                    <h2 className="text-center text-[22px] font-extrabold text-slate-900 leading-[1.3]">
                      {subject || 'Khám Phá Các Bộ Sưu Tập Mới Nhất'}
                    </h2>
                    <p className="text-center text-slate-500 text-[14px] mt-4 leading-relaxed whitespace-pre-wrap">
                      {bulkMessage || 'Đừng bỏ lỡ cơ hội nhận hoa hồng cực cao với những sản phẩm đang hot rần rần trên Shopee và Lazada.'}
                    </p>

                    <div className="mt-6 aspect-[16/9] bg-slate-100 rounded-xl overflow-hidden shadow-sm border border-slate-100">
                      <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop" className="w-full h-full object-cover" alt="Hero" />
                    </div>

                    <div className="mt-7">
                      <a href={campaignUrl || '#'} className="block w-full bg-blue-500 text-white text-center font-semibold py-3.5 rounded-lg text-[15px] hover:bg-blue-600 transition">
                        Xem Toàn Bộ Chương Trình
                      </a>
                    </div>
                  </div>

                  {(notiType === 'campaign' || notiType === 'product') && campaignProducts.length > 0 && campaignProducts[0].name && (
                    <>
                      <div className="mb-4 mt-6">
                        <h3 className="text-[18px] font-bold text-slate-900 px-2">🔥 Sản Phẩm Nổi Bật</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        {campaignProducts.filter(p => p.name).map((prod, i) => (
                          <div key={prod.productId || i} className="bg-white rounded-xl overflow-hidden shadow-sm flex flex-col border border-slate-100">
                            <div className="h-36 bg-slate-100 shrink-0 p-2">
                              {prod.imageUrl ? (
                                <img src={prod.imageUrl} className="w-full h-full object-cover rounded-lg border border-slate-200/60" alt="" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300 bg-white rounded-lg"><Image className="w-8 h-8" /></div>
                              )}
                            </div>
                            <div className="p-3.5 flex-1 flex flex-col bg-white">
                              <h4 className="font-bold text-[14px] text-slate-900 line-clamp-2 leading-snug flex-1">{prod.name}</h4>
                              <div className="mt-1.5 text-[12px] text-slate-500 line-clamp-2 leading-relaxed">{prod.description || 'Sản phẩm hot từ DealWear...'}</div>
                              <div className="mt-3.5">
                                <div className="bg-slate-100/80 text-blue-600 text-[12px] font-semibold py-2.5 px-3 rounded-md text-center hover:bg-slate-200 cursor-pointer transition">
                                  Lấy Link Affiliate
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Footer preview */}
                  <div className="bg-slate-900 rounded-xl p-8 text-center mt-8">
                    <p className="text-slate-400 text-[13px] mb-6">Tải ứng dụng DealWear để quản lý doanh thu dễ dàng hơn</p>
                    <div className="flex justify-center gap-8 mb-8">
                      <span className="text-blue-500 text-[11px] font-bold cursor-pointer hover:text-blue-400 transition">TẢI TRÊN APP STORE</span>
                      <span className="text-blue-500 text-[11px] font-bold cursor-pointer hover:text-blue-400 transition">TẢI TRÊN GOOGLE PLAY</span>
                    </div>
                    <div className="border-t border-slate-800/80 pt-6">
                      <p className="text-slate-500 text-[11px] leading-[1.6]">
                        Bạn nhận được email này vì bạn đã đăng ký nhận thông báo từ DealWear Affiliate.<br />
                        Nếu không muốn nhận email nữa, bạn có thể <span className="underline cursor-pointer">Hủy đăng ký</span>.<br /><br />
                        © 2026 DealWear Affiliate Vietnam. All rights reserved.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-surface-700/50 bg-surface-800 flex justify-between items-center">
            <p className="text-[12px] text-surface-400 hidden sm:block">
              Đảm bảo nội dung không chứa thông tin nhạy cảm.
            </p>
            <div className="flex gap-3 w-full sm:w-auto">
              <Button variant="ghost" onClick={onClose} className="flex-1 sm:flex-none">Hủy</Button>
              <Button
                variant="primary"
                icon={Send}
                onClick={handleBulkSend}
                loading={sending}
                disabled={sending}
                className="flex-1 sm:flex-none shadow-lg shadow-brand-500/25"
              >
                Phát hành {notiType === 'campaign' ? 'Chiến dịch' : 'Thông báo'}
              </Button>
            </div>
          </div>
        </MotionDiv>
      </div>
    </AnimatePresence>
  );
}
