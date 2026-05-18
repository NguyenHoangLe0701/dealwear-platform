import api from './api';

export const crawlerService = {
  /**
   * Yêu cầu hệ thống cào dữ liệu từ một tài khoản Instagram
   * @param {string} target - Username Instagram (VD: 'aphiau_garments')
   * @param {number} limit - Số lượng bài viết muốn lấy
   * @param {string} webhookUrl - URL n8n để nhận thông báo khi xong
   */
  startCrawl: async (target, shopId = null, limit = 500) => {
    // Webhook trỏ về product-service lấy domain động
    const webhookUrl = `${globalThis.location.origin}/api/v1/products/partner-shops/crawl-webhook`;
    
    // Gọi qua Gateway thay vì gọi trực tiếp
    const { data } = await api.post('/crawler/crawl', {
      target,
      limit,
      shopId,
      webhookUrl,
      type: 'USER_POSTS'
    });
    return data;
  },

  /**
   * Kiểm tra trạng thái sức khỏe của Crawler Service
   */
  getHealth: async () => {
    const { data } = await api.get('/crawler/health');
    return data;
  }
};
