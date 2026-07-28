import api from './api';

/**
 * Gửi yêu cầu liên hệ tư vấn sản phẩm đối tác
 * @param {Object} payload
 * @returns {Promise<Object>}
 */
export async function submitContactLead(payload) {
  const { data } = await api.post('/products/public/contact-lead', payload);
  return data;
}
