import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { PriceEntry } from '../../../types/index';
import Portal from '../../../components/Portal';

interface PriceEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (price: number, store: string, date: string) => Promise<void>;
  entry?: PriceEntry | null; // Présent si modification
  unitSymbol: string;
  existingStores: string[]; // Pour suggestions à l'utilisateur
}

export const PriceEntryModal: React.FC<PriceEntryModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  entry,
  unitSymbol,
  existingStores,
}) => {
  const [price, setPrice] = useState('');
  const [store, setStore] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (entry) {
      setPrice(entry.price.toString());
      setStore(entry.store);
      setDate(entry.date);
    } else {
      setPrice('');
      setStore('');
      setDate(new Date().toISOString().split('T')[0]); // Date du jour par défaut
    }
    setError(null);
  }, [entry, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Veuillez saisir un prix valide supérieur à 0.');
      return;
    }

    if (!store.trim()) {
      setError('Veuillez spécifier le nom du magasin.');
      return;
    }

    if (!date) {
      setError('Veuillez choisir une date pour le relevé.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(parsedPrice, store.trim(), date);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Portal onEscapeKey={onClose}>
      <div
        className="modal-overlay"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="price-entry-modal-title"
      >
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title" id="price-entry-modal-title">
            {entry ? 'Modifier le relevé' : 'Ajouter un relevé de prix'}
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
            <label className="label" htmlFor="entry-price">Prix ({unitSymbol})</label>
            <input
              id="entry-price"
              type="number"
              step="0.01"
              min="0.01"
              className="input"
              placeholder="Ex: 2.20"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="label" htmlFor="entry-store">Magasin / Enseigne</label>
            <input
              id="entry-store"
              type="text"
              className="input"
              placeholder="Ex: Otera, Carrefour..."
              value={store}
              onChange={(e) => setStore(e.target.value)}
              list="suggested-stores"
              disabled={loading}
              required
            />
            {/* Liste de suggestions de magasins déjà saisis par l'utilisateur */}
            {existingStores.length > 0 && (
              <datalist id="suggested-stores">
                {existingStores.map((st) => (
                  <option key={st} value={st} />
                ))}
              </datalist>
            )}
          </div>

          <div className="form-group">
            <label className="label" htmlFor="entry-date">Date du relevé</label>
            <input
              id="entry-date"
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={loading}
              max={new Date().toISOString().split('T')[0]} // Ne permet pas de choisir le futur
              required
            />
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
              disabled={loading}
            >
              {loading ? <div className="loader" style={{ width: '18px', height: '18px', borderTopColor: 'white' }}></div> : 'Valider'}
            </button>
          </div>
        </form>
        </div>
      </div>
    </Portal>
  );
};
export default PriceEntryModal;
