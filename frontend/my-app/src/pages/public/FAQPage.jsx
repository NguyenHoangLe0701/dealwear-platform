/**
 * FAQPage — Câu hỏi thường gặp DealWear.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  HelpCircle, ChevronDown, Search, ShoppingCart,
  CreditCard, Truck, RotateCcw, ArrowRight,
  MessageCircle, User,
} from 'lucide-react';

const FAQ_CATEGORIES = [
  { id: 'all', label: 'Tất cả', icon: HelpCircle },
  { id: 'shopping', label: 'Mua hàng', icon: ShoppingCart },
  { id: 'payment', label: 'Thanh toán', icon: CreditCard },
  { id: 'shipping', label: 'Vận chuyển', icon: Truck },
  { id: 'return', label: 'Đổi trả', icon: RotateCcw },
  { id: 'account', label: 'Tài khoản', icon: User },
];

const FAQS = [
  {
    id: 1, category: 'shopping',
    q: 'DealWear hoạt động như thế nào?',
    a: 'DealWear là nền tảng tổng hợp ưu đãi từ các sàn thương mại điện tử (Shopee, Lazada...). Chúng tôi tìm kiếm và hiển thị những deals tốt nhất. Khi bạn nhấn "Mua ngay", bạn sẽ được chuyển đến trang đối tác để hoàn tất giao dịch.',
  },
  {
    id: 2, category: 'shopping',
    q: 'Sản phẩm trên DealWear có chính hãng không?',
    a: 'Có. Chúng tôi ưu tiên hiển thị sản phẩm từ Shopee Mall, các shop có badge "Yêu thích" và các thương hiệu chính hãng. Tuy nhiên, bạn nên kiểm tra thông tin shop trước khi mua.',
  },
  {
    id: 3, category: 'shopping',
    q: 'Giá trên DealWear có khác với giá trên Shopee không?',
    a: 'Giá trên DealWear phản ánh giá hiện tại trên sàn đối tác. Tuy nhiên giá có thể thay đổi tùy theo chương trình khuyến mãi. Bạn nên kiểm tra giá cuối cùng trên trang đối tác trước khi thanh toán.',
  },
  {
    id: 4, category: 'payment',
    q: 'DealWear hỗ trợ những phương thức thanh toán nào?',
    a: 'Thanh toán được thực hiện trên trang đối tác (Shopee, Lazada...) nên bạn có thể sử dụng tất cả phương thức mà đối tác hỗ trợ: Ví MoMo, ZaloPay, ShopeePay, thẻ ngân hàng, COD, trả góp 0%.',
  },
  {
    id: 5, category: 'payment',
    q: 'Tôi có cần thanh toán gì trên DealWear không?',
    a: 'Không. DealWear hoàn toàn miễn phí cho người mua hàng. Bạn chỉ thanh toán trên trang đối tác khi mua sản phẩm. DealWear nhận hoa hồng affiliate từ đối tác.',
  },
  {
    id: 6, category: 'shipping',
    q: 'Thời gian giao hàng là bao lâu?',
    a: 'Thời gian giao hàng phụ thuộc vào đối tác vận chuyển và vị trí của bạn. Thông thường: Nội thành HCM, HN: 1-2 ngày. Các tỉnh thành khác: 2-5 ngày. Bạn có thể theo dõi đơn hàng trên trang đối tác.',
  },
  {
    id: 7, category: 'shipping',
    q: 'Phí vận chuyển là bao nhiêu?',
    a: 'Phí vận chuyển do đối tác quy định. Nhiều sản phẩm được miễn phí ship. Trên Shopee, đơn từ 199K thường được freeship. DealWear sẽ hiển thị thông tin freeship khi có.',
  },
  {
    id: 8, category: 'return',
    q: 'Tôi có thể đổi trả sản phẩm không?',
    a: 'Có. Bạn có thể đổi trả trong vòng 7 ngày kể từ khi nhận hàng nếu sản phẩm bị lỗi, sai mô tả hoặc hư hỏng. Chi tiết xem tại trang Chính sách đổi trả.',
  },
  {
    id: 9, category: 'return',
    q: 'Hoàn tiền mất bao lâu?',
    a: 'Sau khi yêu cầu đổi trả được xác nhận, hoàn tiền sẽ được xử lý trong 3-5 ngày làm việc. Tiền sẽ được hoàn về phương thức thanh toán ban đầu hoặc ví DealWear.',
  },
  {
    id: 10, category: 'account',
    q: 'Tôi có cần tạo tài khoản để mua hàng không?',
    a: 'Không bắt buộc. Bạn có thể duyệt sản phẩm và mua hàng mà không cần đăng nhập. Tuy nhiên, tạo tài khoản giúp bạn lưu danh sách yêu thích, theo dõi đơn hàng và nhận thông báo deals mới.',
  },
  {
    id: 11, category: 'account',
    q: 'Làm sao để đăng ký tài khoản?',
    a: 'Nhấn nút "Đăng nhập" trên thanh navigation, chọn "Đăng ký". Bạn có thể đăng ký bằng email hoặc đăng nhập nhanh qua Google, Facebook.',
  },
  {
    id: 12, category: 'account',
    q: 'Thông tin cá nhân của tôi có an toàn không?',
    a: 'Có. DealWear sử dụng mã hóa SSL/TLS để bảo vệ dữ liệu. Chúng tôi không bán hoặc chia sẻ thông tin cá nhân cho bên thứ ba. Chi tiết xem tại Điều khoản sử dụng.',
  },
];

function FAQItem({ faq }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-100 dark:border-surface-800 rounded-2xl overflow-hidden hover:border-brand-200 transition-colors duration-300">
      <button type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 p-5 lg:p-6 text-left hover:bg-gray-50/50 transition-colors"
      >
        <span className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white">{faq.q}</span>
        <ChevronDown className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-300 ${open ? 'rotate-180 text-brand-500' : ''}`} />
      </button>
      <div className={`overflow-hidden transition duration-300 ${open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-5 lg:px-6 pb-5 lg:pb-6 text-gray-500 dark:text-surface-400 leading-relaxed">{faq.a}</div>
      </div>
    </div>
  );
}

FAQItem.propTypes = {
  faq: PropTypes.shape({
    q: PropTypes.string.isRequired,
    a: PropTypes.string.isRequired,
  }).isRequired,
};

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFAQs = FAQS.filter((faq) => {
    const matchCat = activeCategory === 'all' || faq.category === activeCategory;
    const matchSearch = faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || faq.a.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="bg-white dark:bg-surface-900 min-h-dvh">
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-brand-300 text-sm font-medium mb-6 hero-slide-up">
            <HelpCircle className="w-4 h-4" />
            FAQ
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            Câu hỏi <span className="bg-linear-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">thường gặp</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8 hero-slide-up" style={{ animationDelay: '0.2s' }}>
            Tìm câu trả lời nhanh cho mọi thắc mắc về DealWear
          </p>
          {/* Search */}
          <div className="max-w-lg mx-auto hero-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                aria-label="Tìm kiếm câu hỏi"
                placeholder="Tìm kiếm câu hỏi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-13 pr-5 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder:text-gray-500 rounded-2xl text-base focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-8 bg-gray-50 dark:bg-surface-800 border-b border-gray-200 dark:border-surface-700 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide justify-center">
            {FAQ_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button type="button"
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition duration-300 ${
                    activeCategory === cat.id
                      ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                      : 'bg-white dark:bg-surface-900 text-gray-600 dark:text-surface-300 border border-gray-200 dark:border-surface-700 hover:border-brand-300 hover:text-brand-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ List */}
      <section className="py-12 lg:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredFAQs.length === 0 ? (
            <div className="text-center py-20">
              <HelpCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Không tìm thấy câu hỏi</h3>
              <p className="text-gray-500 dark:text-surface-400">Thử thay đổi từ khóa hoặc danh mục tìm kiếm</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFAQs.map((faq) => (
                <FAQItem key={faq.id} faq={faq} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-brand-500/15 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <MessageCircle className="w-12 h-12 text-brand-400 mx-auto mb-6" />
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">Không tìm thấy câu trả lời?</h2>
          <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">Đội ngũ hỗ trợ DealWear luôn sẵn sàng giải đáp mọi thắc mắc của bạn 24/7.</p>
          <Link to="/contact" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-linear-to-r from-brand-500 to-brand-600 text-white font-bold rounded-2xl shadow-2xl shadow-brand-500/30 transition duration-300 hover:-translate-y-1 group">
            Liên hệ chúng tôi
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
