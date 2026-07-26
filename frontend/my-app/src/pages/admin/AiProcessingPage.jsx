import React, { useState } from 'react';
import { Sparkles, Copy, Loader2, Check, ChevronDown } from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Dropdown from '../../components/ui/Dropdown';

const platformOptions = [
  { value: 'Facebook', label: 'Facebook (Bài đăng / Group)' },
  { value: 'TikTok', label: 'TikTok (Caption video)' },
  { value: 'Instagram', label: 'Instagram (Reels / Post)' },
  { value: 'Zalo', label: 'Zalo (Zalo OA / Cá nhân)' },
];

const toneOptions = [
  { value: 'Giật gân, chốt sale, tạo sự khan hiếm', label: '🔥 Giật gân, tạo khan hiếm' },
  { value: 'Hài hước, Gen Z, đu trend', label: '😂 Hài hước, Gen Z, Trending' },
  { value: 'Chuyên nghiệp, chi tiết lợi ích sản phẩm', label: '💼 Chuyên nghiệp, chi tiết' },
  { value: 'Tâm tình, kể chuyện (Storytelling)', label: '📖 Kể chuyện (Storytelling)' },
];

const getCopyButtonClass = (res, isCopied) => {
  if (!res) return 'text-surface-600 bg-surface-800 cursor-not-allowed';
  if (isCopied) return 'bg-success-500/20 text-success-400';
  return 'bg-brand-500/10 text-brand-400 hover:bg-brand-500/20';
};

export default function AiProcessingPage() {
  'use no memo';
  const [productName, setProductName] = useState('');
  const [platform, setPlatform] = useState('Facebook');
  const [tone, setTone] = useState('Giật gân, chốt sale, tạo sự khan hiếm');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleGenerate = async () => {
    if (!productName || !productName.trim()) {
      showToast('Vui lòng nhập tên hoặc mô tả sản phẩm để AI viết content!', 'error');
      return;
    }

    setLoading(true);
    setResult('');
    setCopied(false);

    try {
      const response = await api.post('/ai/generate-caption', {
        productName,
        platform,
        tone
      }, { timeout: 30000 });
      setResult(response.data.content);
      showToast('Tạo nội dung thành công!');
      setLoading(false);
    } catch (error) {
      console.error(error);
      showToast('Lỗi khi gọi AI: ' + (error.response?.data?.message || error.message), 'error');
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    showToast('Đã copy vào Clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div>
        <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-brand-400" /> AI Content Generator
        </h1>
        <p className="text-sm text-surface-400 mt-1">Sử dụng Gemini AI để tự động viết bài quảng cáo bán hàng (Caption)</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form */}
        <div className="lg:col-span-5 space-y-4">
          <Card padding="p-5">
            <h3 className="font-semibold text-surface-200 mb-4">Thông số yêu cầu</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="productName" className="text-sm font-medium text-surface-300 block mb-1.5">Tên / Mô tả Sản phẩm *</label>
                <textarea 
                  id="productName"
                  value={productName} 
                  onChange={(e) => setProductName(e.target.value)} 
                  rows={4} 
                  placeholder="VD: Áo phông form rộng nam nữ unisex, chất cotton 100% dày dặn..."
                  className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 placeholder:text-surface-500 resize-none transition" 
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-300">Nền tảng đăng bài</label>
                <Dropdown 
                  className="w-full"
                  width="w-full"
                  align="left"
                  trigger={
                    <div className="w-full flex items-center justify-between rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 hover:border-surface-500 transition">
                      <span>{platformOptions.find(o => o.value === platform)?.label}</span>
                      <ChevronDown className="w-4 h-4 text-surface-500" />
                    </div>
                  }
                >
                  {(close) => (
                    <>
                      {platformOptions.map((opt) => (
                        <Dropdown.Item 
                          key={opt.value} 
                          onClick={() => { setPlatform(opt.value); close(); }}
                        >
                          <span className={platform === opt.value ? 'text-brand-400 font-medium' : ''}>{opt.label}</span>
                        </Dropdown.Item>
                      ))}
                    </>
                  )}
                </Dropdown>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-300">Giọng điệu (Tone)</label>
                <Dropdown 
                  className="w-full"
                  width="w-full"
                  align="left"
                  placement="top"
                  trigger={
                    <div className="w-full flex items-center justify-between rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 hover:border-surface-500 transition">
                      <span>{toneOptions.find(o => o.value === tone)?.label}</span>
                      <ChevronDown className="w-4 h-4 text-surface-500" />
                    </div>
                  }
                >
                  {(close) => (
                    <>
                      {toneOptions.map((opt) => (
                        <Dropdown.Item 
                          key={opt.value} 
                          onClick={() => { setTone(opt.value); close(); }}
                        >
                          <span className={tone === opt.value ? 'text-brand-400 font-medium' : ''}>{opt.label}</span>
                        </Dropdown.Item>
                      ))}
                    </>
                  )}
                </Dropdown>
              </div>

              <Button 
                onClick={handleGenerate} 
                disabled={loading} 
                className="w-full mt-2 py-3 flex items-center justify-center gap-2 font-semibold shadow-lg shadow-brand-500/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {loading ? 'Đang gọi AI suy nghĩ...' : 'Tạo Content bằng AI'}
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column: Result */}
        <div className="lg:col-span-7">
          <Card padding="p-0" className="h-full flex flex-col overflow-hidden border-surface-700">
            <div className="p-4 border-b border-surface-700/50 bg-surface-800/30 flex items-center justify-between">
              <h3 className="font-semibold text-surface-200">Kết quả (Output)</h3>
              <button type="button" 
                onClick={handleCopy}
                disabled={!result || loading}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  getCopyButtonClass(result, copied)
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Đã Copy' : 'Copy to Clipboard'}
              </button>
            </div>
            <div className="p-5 flex-1 bg-surface-900/50 relative min-h-[300px]">
              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-surface-500 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
                  <p className="text-sm font-medium animate-pulse">Gemini đang phóng bút viết Content...</p>
                </div>
              )}
              {!loading && result && (
                <div className="whitespace-pre-wrap text-surface-200 text-sm leading-relaxed">
                  {result}
                </div>
              )}
              {!loading && !result && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-surface-600">
                  <Sparkles className="w-12 h-12 text-surface-700 mb-3" />
                  <p className="text-sm font-medium">Content AI sẽ hiển thị ở đây.</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-medium transition animate-fade-in ${
          toast.type === 'error'
            ? 'bg-danger-500/90 text-white border border-danger-400/30'
            : 'bg-brand-500/90 text-white border border-brand-400/30'
        }`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
