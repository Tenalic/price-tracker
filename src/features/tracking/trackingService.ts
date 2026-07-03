import api, { USE_MOCKS, delay } from '../../services/api';
import { mockDb } from '../../services/mockDb';
import type { PriceEntry } from '../../types/index';

export const trackingService = {
  async getPriceEntries(productId: string): Promise<PriceEntry[]> {
    if (USE_MOCKS) {
      await delay(300);
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.getPriceEntries(user.id, productId);
    }

    const response = await api.get<PriceEntry[]>(`/products/${productId}/entries`);
    return response.data;
  },

  async createPriceEntry(
    productId: string,
    price: number,
    store: string,
    date: string
  ): Promise<PriceEntry> {
    if (USE_MOCKS) {
      await delay();
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.createPriceEntry(user.id, productId, price, store, date);
    }

    const response = await api.post<PriceEntry>(`/products/${productId}/entries`, {
      price,
      store,
      date,
    });
    return response.data;
  },

  async updatePriceEntry(
    productId: string,
    entryId: string,
    price: number,
    store: string,
    date: string
  ): Promise<PriceEntry> {
    if (USE_MOCKS) {
      await delay();
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.updatePriceEntry(user.id, productId, entryId, price, store, date);
    }

    const response = await api.put<PriceEntry>(`/products/${productId}/entries/${entryId}`, {
      price,
      store,
      date,
    });
    return response.data;
  },

  async deletePriceEntry(productId: string, entryId: string): Promise<void> {
    if (USE_MOCKS) {
      await delay();
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return mockDb.deletePriceEntry(user.id, productId, entryId);
    }

    await api.delete(`/products/${productId}/entries/${entryId}`);
  },
};
export default trackingService;
