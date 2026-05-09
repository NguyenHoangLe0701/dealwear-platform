/**
 * partnerShops.js — Mock data for Partner Shops.
 * Categories focus on fashion: áo khoác, áo, quần, túi, balo.
 * Admin sẽ truyền dữ liệu thật vào qua trang /admin/partner-shops.
 */

export const shopCategories = ['Tất cả', 'Thời trang', 'Áo khoác', 'Áo', 'Quần', 'Túi & Balo', 'Phụ kiện'];

export const productCategories = ['Tất cả', 'Áo khoác', 'Áo thun', 'Áo sơ mi', 'Áo polo', 'Quần dài', 'Quần short', 'Túi xách', 'Balo', 'Phụ kiện'];

export const mockPartnerShops = [
  {
    id: 1,
    slug: 'shop-demo',
    name: 'Shop Demo',
    logo: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=200&h=200&fit=crop',
    coverImage: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1400&h=600&fit=crop',
    description: 'Đây là shop mẫu. Vào Admin > Shops Đối tác để chỉnh sửa hoặc thêm shop mới với dữ liệu thật.',
    contactPhone: '',
    contactZalo: '',
    contactMessenger: '',
    website: '',
    address: '',
    category: 'Thời trang',
    status: 'active',
    commissionRate: 15,
    discountCode: 'DEALWEAR10',
    discountPercent: 5,
    featured: true,
    products: [
      {
        id: 101,
        name: 'Áo Khoác Gió Unisex',
        shopPrice: 350000,
        dealwearPrice: 403000,
        imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop',
        description: 'Áo khoác gió unisex, chất liệu nhẹ chống gió tốt.',
        category: 'Áo khoác',
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Đen', 'Xám', 'Navy'],
        status: 'active',
      },
      {
        id: 102,
        name: 'Áo Thun Oversize Cotton',
        shopPrice: 180000,
        dealwearPrice: 207000,
        imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop',
        description: 'Áo thun cotton 100% form oversize.',
        category: 'Áo thun',
        sizes: ['M', 'L', 'XL'],
        colors: ['Trắng', 'Đen'],
        status: 'active',
      },
    ],
    createdAt: '2026-05-01T00:00:00Z',
  },
];
