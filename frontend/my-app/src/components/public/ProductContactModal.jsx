import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { MessageCircle, Send, PhoneCall, Copy, Check, X, ShieldCheck, Clock, UserCheck } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { submitContactLead } from '../../services/leadService';
import './ProductContactModal.css';

const ProductContactModal = ({ isOpen, onClose, product, shop, discountCode, discountPercent }) => {
  const { user } = useAuth();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [hpAddress, setHpAddress] = useState(''); // Anti-spam Honeypot field
  const [showCallbackForm, setShowCallbackForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [copied, setCopied] = useState(false);
  const [cooldownTime, setCooldownTime] = useState(0); // 60s Anti-spam cooldown

  // Auto pre-fill logged in user info
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (isOpen) {
      if (user) {
        setCustomerName(user.fullName || user.name || user.username || '');
        setCustomerPhone(user.phone || user.phoneNumber || '');
      } else {
        setCustomerName('');
        setCustomerPhone('');
      }
      setHpAddress('');
      setStatusMsg({ type: '', text: '' });
      setCopied(false);
      setShowCallbackForm(false);
    }
  }, [isOpen, user]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Cooldown countdown timer
  useEffect(() => {
    let timer;
    if (cooldownTime > 0) {
      timer = setInterval(() => setCooldownTime(t => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldownTime]);

  if (!isOpen || !product) return null;

  const dealwearPrice = product.dealwearPrice || product.price || 0;
  const shopPrice = product.shopPrice || product.originalPrice || 0;
  const shopContactPhone = shop?.contactPhone || '0338730369';
  const isVlog = (product?.category || '').toUpperCase() === 'VLOG';

  const handleCopyCode = () => {
    if (discountCode) {
      navigator.clipboard.writeText(discountCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  /**
   * Anti-spam strict phone validation for Vietnamese mobile carriers
   */
  const validateVnPhone = (phone) => {
    const clean = phone.replace(/\D/g, '');
    
    // Check if standard 10-digit VN mobile number (03, 05, 07, 08, 09)
    const vnMobileRegex = /^(03|05|07|08|09)\d{8}$/;
    if (!vnMobileRegex.test(clean)) return false;

    // Block obvious fake/junk number patterns
    const junkNumbers = ['0123456789', '0987654321', '0000000000', '0999999999', '0888888888', '0777777777', '0555555555', '0333333333'];
    if (junkNumbers.includes(clean)) return false;
    
    // Block 10 identical digits
    if (/^(\d)\1{9}$/.test(clean)) return false;

    return true;
  };

  const getAutoMessage = () => {
    const codePart = discountCode ? ` (Mã ưu đãi: ${discountCode})` : '';
    const userPart = user ? ` từ tài khoản ${user.email}` : '';
    if (isVlog) {
      return `Chào Shop, mình muốn hỏi về Outfit trong bài "${product.name}"${codePart}${userPart} trên DealWear.`;
    }
    return `Chào Shop, mình muốn hỏi mua sản phẩm "${product.name}"${codePart}${userPart} trên DealWear.`;
  };

  const handleZaloRedirect = () => {
    if (discountCode) handleCopyCode();
    const text = encodeURIComponent(getAutoMessage());
    const cleanPhone = shopContactPhone.replace(/\D/g, '');
    window.open(`https://zalo.me/${cleanPhone}?text=${text}`, '_blank');
  };

  const handleMessengerRedirect = () => {
    if (discountCode) handleCopyCode();
    const mmeSlug = shop?.slug || 'dealwear.vn';
    window.open(`https://m.me/${mmeSlug}`, '_blank');
  };

  const handleTelegramAlert = async (e) => {
    e.preventDefault();

    // 1. Anti-spam Check: Honeypot field check
    if (hpAddress.trim().length > 0) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setStatusMsg({ type: 'success', text: 'Đã gửi thông tin! Shop sẽ liên hệ lại.' });
      }, 1000);
      return;
    }

    // 2. Anti-spam Check: Cooldown timer check
    if (cooldownTime > 0) {
      setStatusMsg({ type: 'error', text: `Bạn vừa gửi yêu cầu. Vui lòng chờ ${cooldownTime}s để gửi lại.` });
      return;
    }

    if (!customerPhone.trim()) {
      setStatusMsg({ type: 'error', text: 'Vui lòng nhập Số điện thoại hoặc Zalo của bạn.' });
      return;
    }

    // 3. Anti-spam Check: Strict VN carrier phone validation
    if (!validateVnPhone(customerPhone)) {
      setStatusMsg({ type: 'error', text: 'Số điện thoại không hợp lệ (Phải là 10 số di động VN, đầu 03/05/07/08/09).' });
      return;
    }

    setIsLoading(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const payload = {
        productId: product.id,
        productName: product.name,
        shopName: shop?.name || 'Shop Đối tác',
        dealwearPrice: Number(dealwearPrice),
        discountCode: discountCode || '',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: user?.email || '',
        accountStatus: user ? 'VERIFIED_MEMBER' : 'GUEST',
        channel: 'TELEGRAM',
      };

      await submitContactLead(payload);

      // Start 60-second anti-spam cooldown
      setCooldownTime(60);

      setStatusMsg({
        type: 'success',
        text: '🎉 Đã gửi thành công! Chủ shop sẽ liên hệ tư vấn lại cho bạn qua SĐT/Zalo này.',
      });
      setIsLoading(false);
    } catch (err) {
      console.error(err);
      setStatusMsg({
        type: 'error',
        text: 'Không thể gửi yêu cầu. Bạn vui lòng bấm nút "Nhắn Zalo" ở trên để trao đổi trực tiếp với Shop nhé.',
      });
      setIsLoading(false);
    }
  };

  const renderSubmitButtonContent = () => {
    if (isLoading) {
      return <span>Đang gửi...</span>;
    }
    if (cooldownTime > 0) {
      return (
        <span className="flex items-center justify-center gap-1">
          <Clock className="w-3.5 h-3.5" /> Chờ {cooldownTime}s
        </span>
      );
    }
    return <span>Gửi yêu cầu</span>;
  };

  return (
    <div className={`pm-overlay ${isOpen ? 'is-open' : ''}`}>
      <button 
        type="button" 
        className="pm-backdrop" 
        onClick={onClose} 
        aria-label="Đóng modal" 
      />
      <div className="pm-card">
        {/* Close button */}
        <button type="button" className="pm-close" onClick={onClose} aria-label="Đóng">
          <X className="w-5 h-5" />
        </button>

        {/* Shop Info Header */}
        <div className="pm-header">
          <div className="pm-shop-info">
            <span className="pm-shop-name">{shop?.name || 'Partner Shop'}</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <h3 className="pm-title">
            {isVlog ? 'Tư vấn Outfit' : 'Liên hệ mua hàng'}
          </h3>
        </div>

        {/* Product Preview Block */}
        <div className="pm-product-preview">
          <img
            src={product.imageUrl || product.image || 'https://placehold.co/100x100?text=Shop'}
            alt={product.name}
            className="pm-thumb"
          />
          <div className="pm-meta">
            <h4 className="pm-name">{product.name}</h4>
            {!isVlog && Number(dealwearPrice) > 0 && (
              <div className="pm-prices">
                <span className="pm-price">{Number(dealwearPrice).toLocaleString('vi-VN')} đ</span>
                {Number(shopPrice) > Number(dealwearPrice) && (
                  <span className="pm-price-old">{Number(shopPrice).toLocaleString('vi-VN')} đ</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Voucher Tag */}
        {discountCode && (
          <div className="pm-voucher">
            <div className="pm-voucher-text">
              <span>Mã giảm <strong>{discountPercent}%</strong> từ Shop</span>
            </div>
            <button type="button" className="pm-copy-btn" onClick={handleCopyCode}>
              <code>{discountCode}</code>
              <span className="pm-copy-lbl">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Đã chép' : 'Sao chép'}
              </span>
            </button>
          </div>
        )}

        {/* Main Action Buttons or Callback Form */}
        {showCallbackForm ? (
          /* Callback Form with Anti-Spam Protections & User Account Auto-link */
          <form onSubmit={handleTelegramAlert} className="pm-form">
            {/* Honeypot hidden input field */}
            <div style={{ display: 'none' }} aria-hidden="true">
              <input
                type="text"
                name="hp_address_check"
                tabIndex={-1}
                value={hpAddress}
                onChange={(e) => setHpAddress(e.target.value)}
                autoComplete="off"
              />
            </div>

            {user && (
              <div className="pm-user-badge">
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Tài khoản: <strong>{user.email}</strong> (Đã xác thực)</span>
              </div>
            )}

            <div className="pm-field">
              <label htmlFor="customerName">Họ tên của bạn</label>
              <input
                type="text"
                id="customerName"
                placeholder="Nhập họ tên"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                disabled={isLoading || cooldownTime > 0}
              />
            </div>

            <div className="pm-field">
              <label htmlFor="customerPhone">Số điện thoại / Zalo *</label>
              <input
                type="tel"
                id="customerPhone"
                placeholder="0912 345 678"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
                disabled={isLoading || cooldownTime > 0}
              />
            </div>

            {statusMsg.text && (
              <div className={`pm-msg ${statusMsg.type}`}>
                {statusMsg.text}
              </div>
            )}

            <div className="pm-form-actions">
              <button type="button" className="pm-btn-back" onClick={() => setShowCallbackForm(false)}>
                Quay lại
              </button>
              <button 
                type="submit" 
                className="pm-btn-submit" 
                disabled={isLoading || cooldownTime > 0}
              >
                {renderSubmitButtonContent()}
              </button>
            </div>
          </form>
        ) : (
          <div className="pm-buttons">
            <button type="button" className="pm-btn-zalo" onClick={handleZaloRedirect}>
              <MessageCircle className="w-5 h-5" />
              <span>Nhắn Zalo với Shop ({shopContactPhone})</span>
            </button>

            <div className="pm-row-btns">
              <button type="button" className="pm-btn-messenger" onClick={handleMessengerRedirect}>
                <Send className="w-4 h-4" />
                <span>Messenger</span>
              </button>
              <button type="button" className="pm-btn-callback" onClick={() => setShowCallbackForm(true)}>
                <PhoneCall className="w-4 h-4" />
                <span>Để lại SĐT</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

ProductContactModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  product: PropTypes.object,
  shop: PropTypes.object,
  discountCode: PropTypes.string,
  discountPercent: PropTypes.number,
};

export default ProductContactModal;
