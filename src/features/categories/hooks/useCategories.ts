import { useState, useEffect, useCallback } from 'react';
import type { Category } from '../../../types/index';
import categoryService from '../categoryService';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await categoryService.getCategories();
      setCategories(data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors du chargement des catégories');
    } finally {
      setLoading(false);
    }
  }, []);

  const createCategory = async (name: string, icon: string) => {
    setError(null);
    try {
      const newCat = await categoryService.createCategory(name, icon);
      setCategories((prev) => [...prev, newCat]);
      return newCat;
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de la création de la catégorie');
      throw err;
    }
  };

  const deleteCategory = async (id: string) => {
    setError(null);
    try {
      await categoryService.deleteCategory(id);
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de la suppression de la catégorie (elle est peut-être liée à des produits)');
      throw err;
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    loading,
    error,
    refresh: fetchCategories,
    createCategory,
    deleteCategory,
  };
};
export default useCategories;
