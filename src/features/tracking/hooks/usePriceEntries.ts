import { useState, useEffect, useCallback, useMemo } from 'react';
import type { PriceEntry } from '../../../types/index';
import trackingService from '../trackingService';

export const usePriceEntries = (productId?: string) => {
  const [entries, setEntries] = useState<PriceEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEntries = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await trackingService.getPriceEntries(productId);
      // Trier par date décroissante par défaut (les plus récents en premier)
      const sorted = [...data].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setEntries(sorted);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors du chargement des relevés de prix');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  const createEntry = async (price: number, store: string, date: string) => {
    if (!productId) return;
    setError(null);
    try {
      const newEntry = await trackingService.createPriceEntry(productId, price, store, date);
      setEntries((prev) => {
        const updated = [...prev, newEntry];
        return updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      });
      return newEntry;
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de la création du relevé');
      throw err;
    }
  };

  const updateEntry = async (entryId: string, price: number, store: string, date: string) => {
    if (!productId) return;
    setError(null);
    try {
      const updatedEntry = await trackingService.updatePriceEntry(
        productId,
        entryId,
        price,
        store,
        date
      );
      setEntries((prev) => {
        const updated = prev.map((entry) => (entry.id === entryId ? updatedEntry : entry));
        return updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      });
      return updatedEntry;
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de la modification du relevé');
      throw err;
    }
  };

  const deleteEntry = async (entryId: string) => {
    if (!productId) return;
    setError(null);
    try {
      await trackingService.deletePriceEntry(productId, entryId);
      setEntries((prev) => prev.filter((entry) => entry.id !== entryId));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de la suppression du relevé');
      throw err;
    }
  };

  useEffect(() => {
    if (productId) {
      fetchEntries();
    } else {
      setEntries([]);
      setLoading(false);
    }
  }, [productId, fetchEntries]);

  // Statistiques calculées pour l'UI
  const stats = useMemo(() => {
    if (entries.length === 0) return { min: 0, max: 0, average: 0, current: 0, storeMin: '' };
    const prices = entries.map((e) => e.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const average = prices.reduce((acc, p) => acc + p, 0) / prices.length;
    
    // Le plus récent (par date)
    const sortedByDateAsc = [...entries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const current = sortedByDateAsc[sortedByDateAsc.length - 1].price;

    const entryMin = entries.find((e) => e.price === min);

    return {
      min,
      max,
      average,
      current,
      storeMin: entryMin ? entryMin.store : '',
    };
  }, [entries]);

  return {
    entries,
    loading,
    error,
    stats,
    refresh: fetchEntries,
    createEntry,
    updateEntry,
    deleteEntry,
  };
};
export default usePriceEntries;
