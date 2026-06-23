import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const FAQS = [
  {
    id: 'faq-01',
    question: 'DealWear có cam kết sản phẩm chính hãng không?',
    answer: 'Tất cả sản phẩm trên nền tảng (cả hàng mới và Secondhand) đều phải trải qua quy trình kiểm định nghiêm ngặt. Đối với hàng Secondhand, chúng tôi có đội ngũ chuyên gia xác thực (Authentication) trước khi giao đến tay bạn.'
  },
  {
    id: 'faq-02',
    question: 'Chính sách đổi trả hoạt động như thế nào?',
    answer: 'Bạn có 7 ngày để yêu cầu đổi trả hoàn toàn miễn phí đối với sản phẩm mới nếu có lỗi từ nhà sản xuất. Với sản phẩm Secondhand, bạn được quyền quay video đồng kiểm khi nhận hàng, nếu mô tả sai lệch sẽ được hoàn tiền 100%.'
  },
  {
    id: 'faq-03',
    question: 'Thời gian giao hàng mất bao lâu?',
    answer: 'Đối với các sản phẩm có sẵn, thời gian giao hàng thường từ 2-4 ngày làm việc. Đặc biệt, các đơn hàng nội thành Hà Nội và TP.HCM có thể nhận hàng ngay trong ngày qua dịch vụ Giao hàng hỏa tốc.'
  },
  {
    id: 'faq-04',
    question: 'Quy trình ký gửi đồ Secondhand diễn ra thế nào?',
    answer: 'Rất đơn giản! Bạn chỉ cần tạo tài khoản, đăng tải hình ảnh và mô tả tình trạng sản phẩm. DealWear sẽ duyệt bài trong 24h. Khi có người mua, bạn chỉ việc đóng gói, bưu tá của chúng tôi sẽ đến tận nhà lấy hàng.'
  }
];

export default function HomeFAQ() {
  const [openId, setOpenId] = useState('faq-01');

  return (
    <section className="py-10 lg:py-16 bg-white dark:bg-surface-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
            Câu hỏi thường gặp
          </h2>
          <p className="text-gray-500 dark:text-surface-400 font-medium">
            Mọi thắc mắc của bạn về quy trình mua sắm và bảo hành tại DealWear.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div 
                key={faq.id}
                className={`border rounded-2xl transition-all duration-300 overflow-hidden ${
                  isOpen ? 'bg-[#bbc2fb]/20 dark:bg-brand-900/20 border-[#bbc2fb] dark:border-brand-700' : 'bg-white dark:bg-surface-900 border-gray-100 dark:border-surface-800 hover:border-gray-200 dark:hover:border-surface-700'
                }`}
              >
                <button type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                >
                  <span className={`text-lg font-bold transition-colors ${isOpen ? 'text-brand-700 dark:text-brand-400' : 'text-gray-900 dark:text-white'}`}>
                    {faq.question}
                  </span>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${isOpen ? 'bg-[#bbc2fb] dark:bg-brand-900/40 rotate-180' : 'bg-gray-50 dark:bg-surface-800'}`}>
                    {isOpen ? <Minus className="w-5 h-5 text-brand-700 dark:text-brand-400" /> : <Plus className="w-5 h-5 text-gray-500 dark:text-surface-400" />}
                  </div>
                </button>
                <div 
                  className={`px-6 overflow-hidden transition-all duration-500 ease-in-out ${
                    isOpen ? 'max-h-60 pb-5 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="text-gray-600 dark:text-surface-300 leading-relaxed font-medium">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
