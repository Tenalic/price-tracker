import { useState, useEffect, useCallback } from 'react';
import type { Product, UnitType } from '../../../types/index';
import productService from '../productService';

export const useProducts = (initialSearch = '', initialCategory = '') => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>(initialSearch);
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory);

  /** Tri par date décroissante — le produit le plus récent en premier */
  const sortByMostRecent = (list: Product[]): Product[] =>
    [...list].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productService.getProducts(
        search || undefined,
        categoryFilter || undefined
      );
      setProducts(sortByMostRecent(data));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors du chargement des produits');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  const createProduct = async (name: string, categoryId: string, unit: UnitType) => {
    setError(null);
    try {
      const newProduct = await productService.createProduct(name, categoryId, unit);
      // Re-fetch car le nouveau produit a besoin des informations enrichies du serveur (ex: category object)
      await fetchProducts();
      return newProduct;
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de la création du produit');
      throw err;
    }
  };

  const updateProduct = async (id: string, name: string, categoryId: string, unit: UnitType) => {
    setError(null);
    try {
      await productService.updateProduct(id, name, categoryId, unit);
      await fetchProducts();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de la modification du produit');
      throw err;
    }
  };

  const deleteProduct = async (id: string) => {
    setError(null);
    try {
      await productService.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de la suppression du produit');
      throw err;
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    refresh: fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  };
};
export default useProducts;
