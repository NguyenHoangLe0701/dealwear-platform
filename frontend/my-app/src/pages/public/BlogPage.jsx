/**
 * BlogPage — Blog bài viết DealWear.
 * Professional blog listing with featured post, categories, and search.
 */
import { useState, useMemo } from 'react';
import {
  Clock, ArrowRight, Search,
  BookOpen, ChevronRight, Eye, Heart, MessageCircle,
  Calendar, User, Sparkles,
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Tất cả', count: 12 },
  { name: 'Mẹo mua sắm', count: 4 },
  { name: 'Xu hướng', count: 3 },
  { name: 'Review sản phẩm', count: 3 },
  { name: 'Tin tức', count: 2 },
];

const BLOG_POSTS = [
  {
    id: 1,
    title: 'Top 10 xu hướng thời trang hè 2026 không thể bỏ qua',
    excerpt: 'Khám phá những xu hướng thời trang hot nhất mùa hè năm nay. Từ phong cách minimalist đến streetwear, cùng DealWear cập nhật ngay!',
    category: 'Xu hướng',
    author: 'Phạm Thị Mai',
    date: '20/04/2026',
    readTime: '5 phút',
    views: 2340,
    likes: 156,
    comments: 23,
    featured: true,
    gradient: 'from-brand-500 to-purple-600',
  },
  {
    id: 2,
    title: '7 mẹo săn deal giá rẻ trên Shopee mà bạn nên biết',
    excerpt: 'Bí quyết mua sắm thông minh trên Shopee, tiết kiệm đến 70% với những mẹo đơn giản nhưng hiệu quả.',
    category: 'Mẹo mua sắm',
    author: 'Nguyễn Hoàng Lê',
    date: '18/04/2026',
    readTime: '4 phút',
    views: 1890,
    likes: 134,
    comments: 18,
    gradient: 'from-cyan-500 to-blue-600',
  },
  {
    id: 3,
    title: 'Review chi tiết iPhone 16 Pro Max: Có đáng mua?',
    excerpt: 'Đánh giá toàn diện iPhone 16 Pro Max sau 1 tháng sử dụng. Camera, hiệu năng, pin — mọi thứ bạn cần biết.',
    category: 'Review sản phẩm',
    author: 'Trần Minh Tuấn',
    date: '15/04/2026',
    readTime: '8 phút',
    views: 3450,
    likes: 245,
    comments: 56,
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    id: 4,
    title: 'DealWear chính thức hợp tác với 100+ thương hiệu mới',
    excerpt: 'Tin vui cho các tín đồ mua sắm! DealWear mở rộng hợp tác với hàng trăm thương hiệu hàng đầu.',
    category: 'Tin tức',
    author: 'Nguyễn Hoàng Lê',
    date: '12/04/2026',
    readTime: '3 phút',
    views: 1240,
    likes: 89,
    comments: 12,
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    id: 5,
    title: 'Cách chọn kem chống nắng phù hợp với da bạn',
    excerpt: 'Hướng dẫn chọn kem chống nắng theo từng loại da. SPF bao nhiêu là đủ? Khi nào cần thoa lại?',
    category: 'Review sản phẩm',
    author: 'Phạm Thị Mai',
    date: '10/04/2026',
    readTime: '6 phút',
    views: 1670,
    likes: 112,
    comments: 28,
    gradient: 'from-rose-500 to-pink-600',
  },
  {
    id: 6,
    title: 'Bí quyết phối đồ công sở thanh lịch mà không nhàm chán',
    excerpt: 'Gợi ý 15 set đồ công sở trendy cho cả tuần, phù hợp mọi vóc dáng với ngân sách vừa phải.',
    category: 'Xu hướng',
    author: 'Phạm Thị Mai',
    date: '08/04/2026',
    readTime: '5 phút',
    views: 2100,
    likes: 178,
    comments: 34,
    gradient: 'from-violet-500 to-purple-600',
  },
];

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchCategory = activeCategory === 'Tất cả' || post.category === activeCategory;
      const matchSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const featuredPost = BLOG_POSTS.find((p) => p.featured);
  const regularPosts = filteredPosts.filter((p) => !p.featured || activeCategory !== 'Tất cả' || searchQuery);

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
            <BookOpen className="w-4 h-4" />
            DealWear Blog
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            Khám phá <span className="bg-linear-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">bài viết mới nhất</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto hero-slide-up" style={{ animationDelay: '0.2s' }}>
            Cập nhật xu hướng, mẹo mua sắm thông minh và review sản phẩm từ đội ngũ DealWear
          </p>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="py-8 bg-gray-50 dark:bg-surface-800 border-b border-gray-200 dark:border-surface-700 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                aria-label="Tìm kiếm bài viết"
                placeholder="Tìm kiếm bài viết..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition"
              />
            </div>
            {/* Categories */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              {CATEGORIES.map((cat) => (
                <button type="button"
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition duration-300 ${
                    activeCategory === cat.name
                      ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                      : 'bg-white dark:bg-surface-900 text-gray-600 dark:text-surface-300 border border-gray-200 dark:border-surface-700 hover:border-brand-300 hover:text-brand-600'
                  }`}
                >
                  {cat.name}
                  <span className={`text-xs ${activeCategory === cat.name ? 'text-brand-200' : 'text-gray-400'}`}>
                    ({cat.count})
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      {featuredPost && activeCategory === 'Tất cả' && !searchQuery && (
        <section className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="group relative overflow-hidden rounded-3xl bg-linear-to-br from-gray-900 to-gray-800 p-8 lg:p-12 cursor-pointer hover:shadow-2xl transition duration-500">
              <div className="absolute inset-0 pointer-events-none">
                <div className={`absolute -top-20 -right-20 w-[400px] h-[400px] bg-linear-to-br ${featuredPost.gradient} opacity-20 rounded-full blur-[80px] group-hover:opacity-30 transition-opacity duration-500`} />
              </div>
              <div className="relative z-10 grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-brand-500/20 text-brand-400 text-xs font-semibold rounded-full">{featuredPost.category}</span>
                    <span className="px-3 py-1 bg-amber-500/20 text-amber-400 text-xs font-semibold rounded-full flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Nổi bật
                    </span>
                  </div>
                  <h2 className="text-2xl lg:text-4xl font-bold text-white mb-4 group-hover:text-brand-300 transition-colors">{featuredPost.title}</h2>
                  <p className="text-gray-400 text-lg mb-6 leading-relaxed">{featuredPost.excerpt}</p>
                  <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-surface-400">
                    <span className="flex items-center gap-1.5"><User className="w-4 h-4" />{featuredPost.author}</span>
                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{featuredPost.date}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{featuredPost.readTime}</span>
                  </div>
                </div>
                <div className={`hidden lg:flex h-64 bg-linear-to-br ${featuredPost.gradient} rounded-2xl items-center justify-center opacity-80 group-hover:opacity-100 group-hover:scale-105 transition duration-500`}>
                  <BookOpen className="w-20 h-20 text-white/50" />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Blog Grid */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {regularPosts.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Không tìm thấy bài viết</h3>
              <p className="text-gray-500 dark:text-surface-400">Thử thay đổi từ khóa hoặc danh mục tìm kiếm</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {regularPosts.map((post) => (
                <article key={post.id} className="group bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 overflow-hidden hover:shadow-xl hover:shadow-gray-200/50 hover:-translate-y-1 transition duration-500 cursor-pointer">
                  {/* Card Image Placeholder */}
                  <div className={`h-48 bg-linear-to-br ${post.gradient} flex items-center justify-center relative overflow-hidden`}>
                    <BookOpen className="w-12 h-12 text-white/40 group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-full">{post.category}</span>
                    </div>
                  </div>
                  {/* Card Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-brand-600 transition-colors line-clamp-2">{post.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-surface-400 leading-relaxed mb-4 line-clamp-2">{post.excerpt}</p>
                    {/* Meta */}
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{post.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.readTime}</span>
                      </div>
                    </div>
                    {/* Stats & Read more */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-surface-800">
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.views.toLocaleString()}</span>
                        <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{post.likes}</span>
                        <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" />{post.comments}</span>
                      </div>
                      <span className="text-brand-600 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition">
                        Đọc <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Load More */}
          <div className="text-center mt-12">
            <button type="button" className="inline-flex items-center gap-2 px-8 py-3.5 bg-gray-100 dark:bg-surface-700 hover:bg-gray-200 text-gray-700 dark:text-surface-200 font-semibold rounded-xl transition duration-300 hover:-translate-y-0.5">
              Xem thêm bài viết
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
