import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Trash2, Edit2, ShoppingBag, PlusCircle, AlertCircle } from 'lucide-react';
import useProducts from '../hooks/useProducts';
import useCategories from '../../categories/hooks/useCategories';
import ProductModal from './ProductModal';
import type { Product } from '../../../types/index';
import { formatCurrency, formatRelativeDate } from '../../../utils/formatters';
import { getCategoryIcon } from '../../../utils/icons';
import './ProductDashboard.css';

export const ProductDashboard: React.FC = () => {
  const navigate = useNavigate();
  
  // Hooks de données
  const {
    products,
    loading: productsLoading,
    error: productsError,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useProducts();

  const {
    categories,
    loading: categoriesLoading,
    createCategory,
  } = useCategories();

  // États pour la modale produit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation(); // Évite la navigation vers la fiche produit
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Évite la navigation
    if (confirm('Voulez-vous vraiment supprimer ce produit et tous ses relevés associés ?')) {
      try {
        await deleteProduct(id);
      } catch (err) {
        alert('Erreur lors de la suppression du produit');
      }
    }
  };

  const handleModalSubmit = async (name: string, categoryId: string, unit: any) => {
    if (editingProduct) {
      await updateProduct(editingProduct.id, name, categoryId, unit);
    } else {
      await createProduct(name, categoryId, unit);
    }
  };

  const handleCardClick = (productId: string) => {
    navigate(`/products/${productId}`);
  };

  const getUnitSymbol = (unit: string) => {
    if (unit === 'KG') return '/kg';
    if (unit === 'LITER') return '/l';
    return '/u';
  };

  const showLoader = productsLoading || categoriesLoading;

  return (
    <div className="animate-fade-in">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Mes Prix</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>
            Suivez et comparez les prix de vos produits du quotidien.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={20} />
          Ajouter un produit
        </button>
      </div>

      {productsError && (
        <div className="auth-error" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={18} />
          <span>{productsError}</span>
        </div>
      )}

      {/* Barre de Recherche et de Filtrage */}
      <div className="filters-bar">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="input search-input"
            placeholder="Rechercher un produit par nom..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">Toutes les catégories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Grille de Produits */}
      {showLoader ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="loader"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <ShoppingBag size={48} className="empty-state-icon" />
          <h3>Aucun produit trouvé</h3>
          <p style={{ margin: '0.5rem 0 1.5rem', maxWidth: '400px' }}>
            {search || categoryFilter
              ? "Essayez de modifier vos critères de recherche ou de filtre pour trouver ce que vous cherchez."
              : "Commencez à ajouter des produits manuellement pour suivre l'historique de vos magasins favoris."}
          </p>
          {!search && !categoryFilter && (
            <button className="btn btn-primary" onClick={handleOpenAddModal}>
              <PlusCircle size={18} />
              Ajouter votre premier produit
            </button>
          )}
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div
              key={product.id}
              className="card product-card animate-fade-in"
              onClick={() => handleCardClick(product.id)}
            >
              <div>
                <div className="product-card-header">
                  <div className="category-icon-wrapper" title={product.category.name}>
                    {getCategoryIcon(product.category.icon)}
                  </div>
                  <span className="badge badge-secondary">{product.category.name}</span>
                </div>

                <h3 className="product-name" title={product.name}>
                  {product.name}
                </h3>
              </div>

              <div className="product-card-body">
                {product.lastPrice !== undefined && product.lastPrice !== null ? (
                  <div>
                    <div className="price-display">
                      <span className="price-amount">{formatCurrency(product.lastPrice)}</span>
                      <span className="price-unit">{getUnitSymbol(product.unit)}</span>
                    </div>
                    <div className="price-store">
                      <span>chez {product.lastStore || 'Inconnu'}</span>
                    </div>
                  </div>
                ) : (
                  <div style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.875rem', fontStyle: 'italic', margin: '0.5rem 0' }}>
                    Aucun prix relevé
                  </div>
                )}
              </div>

              <div className="product-card-footer">
                <span className="last-update-time">
                  {formatRelativeDate(product.updatedAt)}
                </span>

                <div className="product-actions">
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '6px' }}
                    onClick={(e) => handleOpenEditModal(e, product)}
                    title="Modifier le produit"
                    aria-label="Modifier le produit"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '6px', color: 'hsl(var(--destructive))' }}
                    onClick={(e) => handleDeleteProduct(e, product.id)}
                    title="Supprimer le produit"
                    aria-label="Supprimer le produit"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modale de Création/Édition */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        product={editingProduct}
        categories={categories}
        onCreateCategory={createCategory}
      />
    </div>
  );
};

export default ProductDashboard;
