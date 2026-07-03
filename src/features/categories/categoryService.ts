import api, { USE_MOCKS, delay } from '../../services/api';
import { mockDb } from '../../services/mockDb';
import type { Category } from '../../types/index';

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    if (USE_MOCKS) {
      await delay(200);
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.getCategories(user.id);
    }

    const response = await api.get<Category[]>('/categories');
    return response.data;
  },

  async createCategory(name: string, icon: string): Promise<Category> {
    if (USE_MOCKS) {
      await delay();
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.createCategory(user.id, name, icon);
    }

    const response = await api.post<Category>('/categories', { name, icon });
    return response.data;
  },

  async deleteCategory(id: string): Promise<void> {
    if (USE_MOCKS) {
      await delay();
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.deleteCategory(user.id, id);
    }

    await api.delete(`/categories/${id}`);
  },
};
export default categoryService;
