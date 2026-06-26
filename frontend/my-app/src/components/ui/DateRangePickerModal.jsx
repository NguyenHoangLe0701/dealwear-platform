import { useState } from 'react';
import { Calendar, ChevronRight, AlertCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import Input from './Input';
import PropTypes from 'prop-types';

export default function DateRangePickerModal({ isOpen, onClose, onApply, currentRange }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  // Initialize with current values when modal opens (render phase update)
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      if (currentRange?.type === 'custom') {
        setStartDate(currentRange.start || '');
        setEndDate(currentRange.end || '');
      } else {
        setStartDate('');
        setEndDate('');
      }
      setError('');
    }
  }

  const handleApply = () => {
    if (!startDate || !endDate) {
      setError('Vui lòng chọn cả ngày bắt đầu và ngày kết thúc');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setError('Ngày bắt đầu không được lớn hơn ngày kết thúc');
      return;
    }
    
    // Check if end date is in the future
    const today = new Date().toISOString().split('T')[0];
    if (new Date(endDate) > new Date(today)) {
      setError('Ngày kết thúc không được vượt quá ngày hiện tại');
      return;
    }

    setError('');
    onApply({ type: 'custom', start: startDate, end: endDate });
    onClose();
  };

  const handleQuickSelect = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);

    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
    setError('');
  };

  const handleThisMonth = () => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    
    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
    setError('');
  };

  const handleLastMonth = () => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 0);
    
    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
    setError('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tùy chỉnh khoảng ngày"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Hủy bỏ</Button>
          <Button variant="primary" onClick={handleApply}>Áp dụng bộ lọc</Button>
        </>
      }
    >
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Quick Filters */}
        <div className="w-full md:w-1/3 flex flex-col gap-2 border-b md:border-b-0 md:border-r border-surface-700/50 pb-4 md:pb-0 md:pr-4">
          <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Truy cập nhanh</p>
          <button 
            type="button" 
            onClick={() => handleQuickSelect(0)}
            className="flex items-center justify-between p-2 rounded-lg text-sm text-surface-200 hover:text-white hover:bg-surface-700/50 transition-colors text-left"
          >
            Hôm nay <ChevronRight className="w-4 h-4 opacity-50" />
          </button>
          <button 
            type="button" 
            onClick={() => handleQuickSelect(7)}
            className="flex items-center justify-between p-2 rounded-lg text-sm text-surface-200 hover:text-white hover:bg-surface-700/50 transition-colors text-left"
          >
            7 ngày qua <ChevronRight className="w-4 h-4 opacity-50" />
          </button>
          <button 
            type="button" 
            onClick={() => handleQuickSelect(30)}
            className="flex items-center justify-between p-2 rounded-lg text-sm text-surface-200 hover:text-white hover:bg-surface-700/50 transition-colors text-left"
          >
            30 ngày qua <ChevronRight className="w-4 h-4 opacity-50" />
          </button>
          <button 
            type="button" 
            onClick={handleThisMonth}
            className="flex items-center justify-between p-2 rounded-lg text-sm text-surface-200 hover:text-white hover:bg-surface-700/50 transition-colors text-left"
          >
            Tháng này <ChevronRight className="w-4 h-4 opacity-50" />
          </button>
          <button 
            type="button" 
            onClick={handleLastMonth}
            className="flex items-center justify-between p-2 rounded-lg text-sm text-surface-200 hover:text-white hover:bg-surface-700/50 transition-colors text-left"
          >
            Tháng trước <ChevronRight className="w-4 h-4 opacity-50" />
          </button>
        </div>

        {/* Date Inputs */}
        <div className="w-full md:w-2/3 flex flex-col gap-4">
          <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1">Chọn thời gian cụ thể</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDateFilter" className="block text-sm font-medium text-surface-300 mb-1.5">Từ ngày</label>
              <Input 
                id="startDateFilter"
                type="date" 
                icon={Calendar}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label htmlFor="endDateFilter" className="block text-sm font-medium text-surface-300 mb-1.5">Đến ngày</label>
              <Input 
                id="endDateFilter"
                type="date" 
                icon={Calendar}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          {error && (
            <div className="mt-2 flex items-center gap-2 p-3 rounded-lg bg-danger-500/10 text-danger-400 text-sm animate-fade-in border border-danger-500/20">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-auto pt-4 text-xs text-surface-500 flex items-start gap-2">
            <Calendar className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>Dữ liệu phân tích sẽ được truy vấn dựa trên mốc thời gian thực tế ghi nhận lượt Click hoặc Đơn hàng thành công từ Shopee.</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

DateRangePickerModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onApply: PropTypes.func.isRequired,
  currentRange: PropTypes.object
};
