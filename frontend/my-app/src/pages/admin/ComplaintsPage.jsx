import { useState, useEffect } from 'react';
import { 
  MessageSquare, Search, Reply, Trash2, CheckCircle, Clock, Mail, X, Send
} from 'lucide-react';
import { Card, Button, Badge } from '../../components/ui';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'unread', 'read'
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');

  useEffect(() => {
    const loadComplaints = () => {
      setComplaints(JSON.parse(localStorage.getItem('dealwear_complaints') || '[]'));
    };
    loadComplaints();
    globalThis.addEventListener('storage', loadComplaints);
    globalThis.addEventListener('complaint_added', loadComplaints);
    return () => {
      globalThis.removeEventListener('storage', loadComplaints);
      globalThis.removeEventListener('complaint_added', loadComplaints);
    };
  }, []);

  const handleDelete = (id) => {
    if (globalThis.confirm('Bạn có chắc chắn muốn xóa tin nhắn này?')) {
      const updated = complaints.filter(c => c.id !== id);
      setComplaints(updated);
      localStorage.setItem('dealwear_complaints', JSON.stringify(updated));
    }
  };

  const handleReplyClick = (c) => {
    setReplyingTo(c.id);
    setReplyMessage('');
    
    // Mark as read automatically when opening reply
    if (!c.read) {
      handleMarkRead(c.id);
    }
  };

  const handleSendReply = async (c) => {
    if (!replyMessage.trim()) {
      toast.error('Vui lòng nhập nội dung phản hồi!');
      return;
    }

    const sentTime = new Date(c.date).toLocaleString('vi-VN');
    
    try {
      // Use the actual notification service to send the email
      await api.post('/admin/notifications/send', {
        // eslint-disable-next-line react-hooks/purity
        eventId: `COMPLAINT-REPLY-${crypto.randomUUID()}`,
        recipient: c.email,
        type: 'EMAIL',
        subject: `Phản hồi khiếu nại: ${c.topic}`,
        message: 'Bạn có một phản hồi mới từ DealWear',
        metadata: {
          template: 'complaint-reply-email',
          customerName: c.name,
          originalTime: sentTime,
          originalMessage: c.message,
          replyContent: replyMessage
        }
      });
      
      const updated = complaints.map(x => x.id === c.id ? {
        ...x, 
        read: true, 
        replies: [...(x.replies || []), { message: replyMessage, date: new Date().toISOString() }]
      } : x);
      
      setComplaints(updated);
      localStorage.setItem('dealwear_complaints', JSON.stringify(updated));

      toast.success(`Đã gửi phản hồi đến ${c.email}`);
      setReplyingTo(null);
      setReplyMessage('');
    } catch (error) {
      console.error('Lỗi khi gửi email:', error);
      toast.error('Không thể gửi email, vui lòng thử lại sau.');
    }
  };

  const handleMarkRead = (id) => {
    const updated = complaints.map(c => c.id === id ? {...c, read: true} : c);
    setComplaints(updated);
    localStorage.setItem('dealwear_complaints', JSON.stringify(updated));
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'unread') return matchesSearch && !c.read;
    if (filterStatus === 'read') return matchesSearch && c.read;
    return matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100 tracking-tight flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-brand-500" />
            Tin nhắn & Khiếu nại
          </h1>
          <p className="text-sm text-surface-400 mt-1">Quản lý và phản hồi ý kiến từ khách hàng</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="primary" className="px-3 py-1 text-sm font-semibold">
            {complaints.filter(c => !c.read).length} chưa đọc
          </Badge>
          <Badge variant="surface" className="px-3 py-1 text-sm font-semibold">
            {complaints.length} tổng cộng
          </Badge>
        </div>
      </div>

      <Card className="p-4 border-surface-700/40 bg-surface-800/40">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input 
              type="text" 
              placeholder="Tìm kiếm tin nhắn..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-700/50 border border-surface-600 rounded-xl text-sm text-surface-100 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="flex items-center gap-2 bg-surface-700/50 p-1 rounded-xl">
            <button type="button" 
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${filterStatus === 'all' ? 'bg-surface-600 text-white shadow-sm' : 'text-surface-400 hover:text-surface-200'}`}
            >
              Tất cả
            </button>
            <button type="button" 
              onClick={() => setFilterStatus('unread')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${filterStatus === 'unread' ? 'bg-surface-600 text-white shadow-sm' : 'text-surface-400 hover:text-surface-200'}`}
            >
              Chưa đọc
            </button>
            <button type="button" 
              onClick={() => setFilterStatus('read')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${filterStatus === 'read' ? 'bg-surface-600 text-white shadow-sm' : 'text-surface-400 hover:text-surface-200'}`}
            >
              Đã đọc
            </button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {filteredComplaints.length === 0 ? (
          <Card className="p-12 border-surface-700/40 flex flex-col items-center justify-center text-center">
            <MessageSquare className="w-12 h-12 text-surface-600 mb-4" />
            <h3 className="text-lg font-bold text-surface-200 mb-1">Không tìm thấy tin nhắn</h3>
            <p className="text-surface-400 text-sm max-w-md">Chưa có khiếu nại hoặc tin nhắn nào phù hợp với bộ lọc hiện tại.</p>
          </Card>
        ) : (
          filteredComplaints.map(c => (
            <Card key={c.id} className={`p-5 border-surface-700/40 transition-all ${c.read ? 'bg-surface-800/40 hover:bg-surface-800/60' : 'border-l-4 border-l-brand-500 bg-brand-500/5'}`}>
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h3 className={`text-base flex items-center gap-2 ${c.read ? 'font-medium text-surface-300' : 'font-bold text-surface-100'}`}>
                        {c.name}
                        {!c.read && <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-surface-400">
                        <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {c.email}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(c.date).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
                      </div>
                    </div>
                    <div className="px-3 py-1 bg-surface-700/50 text-brand-400 text-xs font-bold rounded-lg whitespace-nowrap border border-surface-600/50">
                      {c.topic}
                    </div>
                  </div>
                  
                  <div className="mt-4 p-4 bg-surface-900/50 rounded-xl border border-surface-700/30">
                    <p className="text-sm text-surface-300 leading-relaxed whitespace-pre-wrap">{c.message}</p>
                  </div>

                  {c.replies && c.replies.length > 0 && (
                    <div className="mt-4 space-y-3 pl-4 border-l-2 border-surface-700/50">
                      {c.replies.map((reply, idx) => (
                        <div key={reply.date || idx} className="p-3 bg-surface-800/80 rounded-xl border border-brand-500/10">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-xs font-bold text-brand-400">Phản hồi của bạn</span>
                            <span className="text-[10px] text-surface-500">
                              {new Date(reply.date).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}
                            </span>
                          </div>
                          <p className="text-sm text-surface-300 leading-relaxed whitespace-pre-wrap">{reply.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {replyingTo === c.id && (
                    <div className="mt-4 p-4 bg-surface-800 rounded-xl border border-brand-500/30 animate-fade-in">
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-semibold text-brand-400">Soạn phản hồi gửi tới {c.email}</label>
                        <button type="button" onClick={() => setReplyingTo(null)} className="text-surface-400 hover:text-surface-200">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        placeholder="Nhập nội dung phản hồi. Hệ thống sẽ tự động chèn vào template email cùng với thông tin ngày giờ gửi khiếu nại..."
                        value={replyMessage}
                        onChange={(e) => setReplyMessage(e.target.value)}
                        className="w-full bg-surface-900 border border-surface-700 rounded-lg p-3 text-sm text-surface-100 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 resize-none mb-3"
                      />
                      <div className="flex justify-end gap-2">
                        <Button variant="surface" size="sm" onClick={() => setReplyingTo(null)}>
                          Hủy
                        </Button>
                        <Button variant="primary" size="sm" icon={Send} onClick={() => handleSendReply(c)}>
                          Gửi phản hồi
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex md:flex-col items-center gap-2 justify-end border-t border-surface-700/40 md:border-t-0 md:border-l md:pl-4 pt-4 md:pt-0 mt-4 md:mt-0">
                  {replyingTo !== c.id && (
                    <Button 
                      variant={c.replies?.length > 0 ? "surface" : "primary"}
                      size="sm" 
                      icon={Reply} 
                      className="w-full md:w-auto"
                      onClick={() => handleReplyClick(c)}
                    >
                      {c.replies?.length > 0 ? 'Phản hồi thêm' : 'Phản hồi'}
                    </Button>
                  )}
                  
                  {!c.read && (
                    <Button 
                      variant="surface" 
                      size="sm" 
                      icon={CheckCircle} 
                      className="w-full md:w-auto"
                      onClick={() => handleMarkRead(c.id)}
                    >
                      Đã xử lý
                    </Button>
                  )}
                  
                  <Button 
                    variant="danger" 
                    size="sm" 
                    icon={Trash2} 
                    className="w-full md:w-auto"
                    onClick={() => handleDelete(c.id)}
                  >
                    Xóa bỏ
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
