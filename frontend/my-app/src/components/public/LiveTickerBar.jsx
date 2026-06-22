/**
 * LiveTickerBar — Scrolling marquee với deals hot trong ngày.
 * Đặc trưng của affiliate deal platforms (Honey, Dealmoon, SlickDeals).
 */

const TICKER_ITEMS = [
  { label: 'Nike Air Force 1 Low', discount: '-40%', platform: 'Shopee', emoji: '👟' },
  { label: 'Adidas Stan Smith', discount: '-30%', platform: 'Shopee', emoji: '👟' },
  { label: 'Túi Coach Tabby', discount: '-35%', platform: 'Lazada', emoji: '👜' },
  { label: 'Zara Blazer Collection', discount: '-25%', platform: 'Shopee', emoji: '🧥' },
  { label: 'Uniqlo AIRism T-Shirt', discount: '-20%', platform: 'Shopee', emoji: '👕' },
  { label: 'MLB New Fit Cap', discount: '-45%', platform: 'Lazada', emoji: '🧢' },
  { label: 'Levi\'s 501 Original', discount: '-28%', platform: 'Shopee', emoji: '👖' },
  { label: 'Converse Chuck Taylor', discount: '-33%', platform: 'Lazada', emoji: '👟' },
];

const PLATFORM_COLORS = {
  'Shopee': '#EE4D2D',
  'Lazada': '#0F136D',
};

export default function LiveTickerBar() {
  // Nhân đôi items để tạo seamless loop
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div className="live-ticker-bar overflow-hidden bg-[#111827] dark:bg-black select-none fixed top-0 left-0 right-0 z-[60]">
      <div className="flex items-center h-[30px]">

        {/* LIVE badge */}
        <div className="flex-shrink-0 flex items-center gap-1.5 px-3 h-full bg-brand-500/90">
          <span className="w-1 h-1 rounded-full bg-white dark:bg-surface-900 animate-pulse" />
          <span className="text-[9px] font-black text-white uppercase tracking-widest">LIVE</span>
        </div>

        {/* Scrolling */}
        <div className="overflow-hidden flex-1">
          <div className="animate-marquee whitespace-nowrap">
            {doubled.map((item, i) => (
              <span key={`${item.label}-${item.platform}-${i}`} className="inline-flex items-center gap-1.5 px-5">
                <span className="text-[10px] font-medium text-white/60">{item.label}</span>
                <span className="text-[10px] font-black text-brand-400">{item.discount}</span>
                <span
                  className="text-[8px] font-bold px-1.5 py-0.5 rounded"
                  style={{ color: PLATFORM_COLORS[item.platform] || '#9CA3AF', background: (PLATFORM_COLORS[item.platform] || '#9CA3AF') + '20' }}
                >
                  {item.platform}
                </span>
                <span className="text-white/15 ml-1">·</span>
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
