import axios from 'axios';
import api from './api';

export const crawlerService = {
  /**
   * Yêu cầu hệ thống cào dữ liệu từ một tài khoản Instagram
   * @param {string} target - Username Instagram (VD: 'aphiau_garments')
   * @param {number} limit - Số lượng bài viết muốn lấy
   * @param {string} webhookUrl - URL n8n để nhận thông báo khi xong
   */
  startCrawl: async (target, shopId = null, limit = 500) => {
    // Webhook trỏ về product-service (thông qua Gateway)
    const webhookUrl = `http://localhost:8080/api/v1/products/partner-shops/crawl-webhook`;
    
    // Sử dụng đường dẫn tương đối để Vite Proxy xử lý (giải quyết triệt để CORS/Redirect)
    const { data } = await axios.post('http://127.0.0.1:3000/crawl', {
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
