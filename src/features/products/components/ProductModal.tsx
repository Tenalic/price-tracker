import React, { useState, useEffect } from 'react';
import { X, FolderPlus } from 'lucide-react';
import type { Product, Category, UnitType } from '../../../types/index';
import { AVAILABLE_ICONS } from '../../../utils/icons';
import Portal from '../../../components/Portal';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, categoryId: string, unit: UnitType) => Promise<void>;
  product?: Product | null; // Si présent, on est en mode édition
  categories: Category[];
  onCreateCategory: (name: string, icon: string) => Promise<Category>;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  product,
  categories,
  onCreateCategory,
}) => {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [unit, setUnit] = useState<UnitType>('KG');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pour la création rapide d'une catégorie à la volée
  const [showCatForm, setShowCatForm] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('tag');
  const [catLoading, setCatLoading] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setCategoryId(product.category.id);
      setUnit(product.unit);
    } else {
      setName('');
      // Sélectionne la première catégorie disponible par défaut
      setCategoryId(categories[0]?.id || '');
      setUnit('KG');
    }
    setError(null);
    setShowCatForm(false);
  }, [product, isOpen, categories]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !categoryId) {
      setError('Veuillez remplir le nom du produit et choisir une catégorie.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(name.trim(), categoryId, unit);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    setCatLoading(true);
    try {
      const created = await onCreateCategory(newCatName.trim(), newCatIcon);
      setCategoryId(created.id);
      setNewCatName('');
      setShowCatForm(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la création de la catégorie.');
    } finally {
      setCatLoading(false);
    }
  };

  return (
    <Portal onEscapeKey={onClose}>
      <div
        className="modal-overlay"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3 className="modal-title" id="product-modal-title">
              {product ? 'Modifier le produit' : 'Ajouter un produit'}
            </h3>
            <button className="btn btn-ghost" style={{ padding: '4px' }} onClick={onClose} aria-label="Fermer">
              <X size={20} />
            </button>
          </div>

          {error && (
            <div className="auth-error" style={{ marginBottom: '1.5rem' }}>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label" htmlFor="prod-name">Nom du produit</label>
              <input
                id="prod-name"
                type="text"
                className="input"
                placeholder="Ex: Bananes Cavendish, Lait..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="label" htmlFor="prod-cat">Catégorie</label>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.75rem', height: 'auto', padding: '2px 6px', display: 'flex', gap: '4px' }}
                  onClick={() => setShowCatForm(!showCatForm)}
                >
                  <FolderPlus size={14} />
                  {showCatForm ? 'Annuler' : 'Créer catégorie'}
                </button>
              </div>

              {!showCatForm ? (
                <select
                  id="prod-cat"
                  className="filter-select"
                  style={{ width: '100%' }}
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={loading}
                  required
                >
                  <option value="" disabled>Sélectionner une catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="card" style={{ padding: '1rem', marginTop: '0.25rem', backgroundColor: 'hsl(var(--secondary) / 0.3)' }}>
                  <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                    <input
                      type="text"
                      className="input"
                      placeholder="Nom de catégorie (ex: Bricolage)"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      disabled={catLoading}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="label">Icône associée</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.5rem' }}>
                      {AVAILABLE_ICONS.map((icon) => (
                        <button
                          key={icon.name}
                          type="button"
                          className={`btn btn-secondary btn-sm`}
                          style={{
                            padding: '6px',
                            border: newCatIcon === icon.name ? '2px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                            backgroundColor: newCatIcon === icon.name ? 'hsl(var(--primary) / 0.1)' : 'transparent',
                          }}
                          onClick={() => setNewCatIcon(icon.name)}
                          title={icon.label}
                        >
                          {AVAILABLE_ICONS.find(i => i.name === icon.name) && (
                            // Rendu simple de l'icône
                            AVAILABLE_ICONS.some(i => i.name === icon.name) ? (
                              // Mappe direct
                              icon.name === 'apple' ? '🍎' :
                              icon.name === 'carrot' ? '🥕' :
                              icon.name === 'coffee' ? '☕' :
                              icon.name === 'wine' ? '🍷' :
                              icon.name === 'drumstick' ? '🍗' :
                              icon.name === 'fish' ? '🐟' :
                              icon.name === 'bread' ? '🥖' :
                              icon.name === 'milk' ? '🥛' :
                              icon.name === 'wrench' ? '🔧' :
                              icon.name === 'shoppingbag' ? '🛍️' : '🏷️'
                            ) : '🏷️'
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ width: '100%' }}
                    onClick={handleCreateCategory}
                    disabled={catLoading || !newCatName.trim()}
                  >
                    Ajouter cette catégorie
                  </button>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="label" htmlFor="prod-unit">Unité de mesure du prix</label>
              <select
                id="prod-unit"
                className="filter-select"
                style={{ width: '100%' }}
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitType)}
                disabled={loading}
                required
              >
                <option value="KG">Prix au Kilo (kg)</option>
                <option value="UNIT">Prix à la Pièce / Unité (u)</option>
                <option value="LITER">Prix au Litre (l)</option>
              </select>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || showCatForm}
              >
                {loading ? <div className="loader" style={{ width: '18px', height: '18px', borderTopColor: 'white' }}></div> : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
};
export default ProductModal;
