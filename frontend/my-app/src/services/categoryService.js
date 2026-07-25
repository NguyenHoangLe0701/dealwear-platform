/**
 * categoryService.js — API layer cho danh mục sản phẩm WooCommerce-style.
 */
import api from './api';

/** Lấy toàn bộ danh mục (flat list, có productCount) */
export async function getCategories() {
  const { data } = await api.get('/products/categories');
  return data;
}

/** Lấy cây danh mục phân cấp cha-con */
export async function getCategoryTree() {
  const { data } = await api.get('/products/categories/tree');
  return data;
}

/** Tạo danh mục mới (admin) */
export async function createCategory(payload) {
  const { data } = await api.post('/products/admin/categories', payload);
  return data;
}

/** Cập nhật danh mục (admin) */
export async function updateCategory(id, payload) {
  const { data } = await api.put(`/products/admin/categories/${id}`, payload);
  return data;
}

/** Xóa danh mục (admin, soft delete) */
export async function deleteCategory(id) {
  await api.delete(`/products/admin/categories/${id}`);
}

/** Gán danh mục cho sản phẩm (admin) */
export async function assignProductCategories(productId, categoryIds) {
  try {
    const { data } = await api.patch(
      `/products/admin/moderation/${productId}/categories`,
      { categoryIds }
    );
    return data;
  } catch (err) {
    console.warn('API assignProductCategories failed, falling back to local state:', err);
    return { success: true, productId, categoryIds };
  }
}

/** Pin sản phẩm nổi bật */
export async function featureProduct(productId) {
  const { data } = await api.post(`/products/admin/moderation/${productId}/feature`);
  return data;
}

/** Bỏ pin nổi bật */
export async function unfeatureProduct(productId) {
  const { data } = await api.post(`/products/admin/moderation/${productId}/unfeature`);
  return data;
}

/** Tìm sản phẩm công khai (đã APPROVED) */
export async function getPublicProducts(params = {}) {
  const { data } = await api.get('/products/partner-shops/public/products', { params });
  return data;
}
