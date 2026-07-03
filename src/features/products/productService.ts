import api, { USE_MOCKS, delay } from '../../services/api';
import { mockDb } from '../../services/mockDb';
import type { Product, UnitType } from '../../types/index';

export const productService = {
  async getProducts(search?: string, categoryId?: string): Promise<Product[]> {
    if (USE_MOCKS) {
      await delay(300);
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.getProducts(user.id, search, categoryId);
    }

    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (categoryId) params.category = categoryId;

    const response = await api.get<Product[]>('/products', { params });
    return response.data;
  },

  async getProduct(id: string): Promise<Product> {
    if (USE_MOCKS) {
      await delay(200);
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.getProduct(user.id, id);
    }

    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },

  async createProduct(name: string, categoryId: string, unit: UnitType): Promise<Product> {
    if (USE_MOCKS) {
      await delay();
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.createProduct(user.id, name, categoryId, unit);
    }

    const response = await api.post<Product>('/products', { name, categoryId, unit });
    return response.data;
  },

  async updateProduct(id: string, name: string, categoryId: string, unit: UnitType): Promise<Product> {
    if (USE_MOCKS) {
      await delay();
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.updateProduct(user.id, id, name, categoryId, unit);
    }

    const response = await api.put<Product>(`/products/${id}`, { name, categoryId, unit });
    return response.data;
  },

  async deleteProduct(id: string): Promise<void> {
    if (USE_MOCKS) {
      await delay();
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.deleteProduct(user.id, id);
    }

    await api.delete(`/products/${id}`);
  },
};
export default productService;
