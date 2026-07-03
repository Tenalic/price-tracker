import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Edit2, Trash2, TrendingUp, TrendingDown, DollarSign, Calendar, SlidersHorizontal, ChevronUp, ChevronDown } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import productService from '../../products/productService';
import usePriceEntries from '../hooks/usePriceEntries';
import PriceEntryModal from './PriceEntryModal';
import type { Product, PriceEntry } from '../../../types/index';
import { formatCurrency, formatDateFr } from '../../../utils/formatters';
import './ProductDetail.css';

// Palette de couleurs pour les différentes courbes de magasins
const STORE_COLORS = [
  '#8B5CF6', // Violet (Primary)
  '#10B981', // Vert
  '#F59E0B', // Ambre
  '#EF4444', // Rouge
  '#3B82F6', // Bleu
  '#EC4899', // Rose
  '#06B6D4', // Cyan
  '#84CC16', // Citron vert
];

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [prodLoading, setProdLoading] = useState(true);
  const [prodError, setProdError] = useState<string | null>(null);

  // Hook pour les relevés de prix
  const {
    entries,
    loading: entriesLoading,
    error: entriesError,
    stats,
    createEntry,
    updateEntry,
    deleteEntry,
  } = usePriceEntries(id);

  // États pour la modale relevés
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PriceEntry | null>(null);

  // États de tri du tableau
  const [sortKey, setSortKey] = useState<'date' | 'price' | 'store'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!id) return;
      setProdLoading(true);
      setProdError(null);
      try {
        const data = await productService.getProduct(id);
        setProduct(data);
      } catch (err: any) {
        console.error(err);
        setProdError(err.response?.data?.message || 'Erreur lors du chargement des détails du produit');
      } finally {
        setProdLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  const handleOpenAddModal = () => {
    setEditingEntry(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (entry: PriceEntry) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (confirm('Voulez-vous vraiment supprimer ce relevé de prix ?')) {
      try {
        await deleteEntry(entryId);
      } catch (err) {
        alert('Erreur lors de la suppression du relevé');
      }
    }
  };

  const handleModalSubmit = async (price: number, store: string, date: string) => {
    if (editingEntry) {
      await updateEntry(editingEntry.id, price, store, date);
    } else {
      await createEntry(price, store, date);
    }
  };

  // Liste de tous les magasins existants pour suggestion
  const existingStores = useMemo(() => {
    const storesSet = new Set(entries.map((e) => e.store));
    return Array.from(storesSet);
  }, [entries]);

  const getUnitSymbol = (unit?: string) => {
    if (unit === 'KG') return '€/kg';
    if (unit === 'LITER') return '€/l';
    return '€/u';
  };

  const getUnitName = (unit?: string) => {
    if (unit === 'KG') return 'Kilo';
    if (unit === 'LITER') return 'Litre';
    return 'Unité';
  };

  // --- Préparation des données pour le graphique Recharts ---
  // Recharts attend un format plat avec un attribut par courbe, ex : [{ date: '01/02', Otera: 2.2, Carrefour: 3.0 }]
  const chartData = useMemo(() => {
    if (entries.length === 0) return [];

    // 1. Grouper les entrées par date
    const dateGroups: Record<string, Record<string, number>> = {};
    
    // On trie par date croissante pour le graphique
    const sortedChronologically = [...entries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    sortedChronologically.forEach((entry) => {
      const formattedDate = formatDateFr(entry.date);
      if (!dateGroups[formattedDate]) {
        dateGroups[formattedDate] = {};
      }
      // On affecte le prix du magasin concerné à cette date
      dateGroups[formattedDate][entry.store] = entry.price;
    });

    // 2. Transformer en tableau compatible Recharts
    return Object.entries(dateGroups).map(([date, storesPrices]) => ({
      date,
      ...storesPrices,
    }));
  }, [entries]);

  // Récupérer la liste des magasins uniques pour tracer les lignes correspondantes
  const uniqueStores = useMemo(() => {
    return existingStores;
  }, [existingStores]);

  // --- Tri du tableau de relevés ---
  const sortedEntries = useMemo(() => {
    const sorted = [...entries];
    sorted.sort((a, b) => {
      let valA: any = a[sortKey];
      let valB: any = b[sortKey];

      if (sortKey === 'date') {
        valA = new Date(a.date).getTime();
        valB = new Date(b.date).getTime();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [entries, sortKey, sortOrder]);

  const toggleSort = (key: 'date' | 'price' | 'store') => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const showLoader = prodLoading || entriesLoading;

  if (prodError) {
    return (
      <div className="auth-container">
        <div className="card text-center" style={{ maxWidth: '500px', padding: '2rem' }}>
          <AlertCircle size={48} className="empty-state-icon" style={{ color: 'hsl(var(--destructive))' }} />
          <h2 style={{ margin: '1rem 0' }}>Erreur de chargement</h2>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1.5rem' }}>{prodError}</p>
          <button className="btn btn-secondary" onClick={() => navigate('/products')}>
            <ArrowLeft size={18} /> Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* En-tête de page */}
      <div className="detail-header">
        <button
          className="back-btn"
          onClick={() => navigate('/products')}
          title="Retour aux produits"
          aria-label="Retour aux produits"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          {product && (
            <>
              <span className="badge badge-primary">{product.category.name}</span>
              <h1 className="product-meta-title">{product.name}</h1>
              <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.875rem' }}>
                Mesure à l'unité : {getUnitName(product.unit)}
              </p>
            </>
          )}
        </div>
        <button
          className="btn btn-primary"
          style={{ marginLeft: 'auto' }}
          onClick={handleOpenAddModal}
          disabled={showLoader}
        >
          <Plus size={20} />
          Nouveau relevé
        </button>
      </div>

      {showLoader ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
          <div className="loader"></div>
        </div>
      ) : (
        <>
          {/* Section Grille de Statistiques */}
          <div className="stats-grid">
            <div className="card stat-card animate-fade-in" style={{ borderLeft: '4px solid hsl(var(--primary))' }}>
              <div className="stat-label">
                <DollarSign size={16} />
                <span>Prix Actuel</span>
              </div>
              <div className="stat-value">{stats.current > 0 ? formatCurrency(stats.current) : '-'}</div>
              <div className="stat-subtext">Dernier relevé enregistré</div>
            </div>

            <div className="card stat-card animate-fade-in" style={{ borderLeft: '4px solid #10B981' }}>
              <div className="stat-label" style={{ color: '#10B981' }}>
                <TrendingDown size={16} />
                <span>Prix le plus Bas</span>
              </div>
              <div className="stat-value">{stats.min > 0 ? formatCurrency(stats.min) : '-'}</div>
              <div className="stat-subtext">
                {stats.storeMin ? `chez ${stats.storeMin}` : 'Aucun relevé'}
              </div>
            </div>

            <div className="card stat-card animate-fade-in" style={{ borderLeft: '4px solid #EF4444' }}>
              <div className="stat-label" style={{ color: '#EF4444' }}>
                <TrendingUp size={16} />
                <span>Prix le plus Haut</span>
              </div>
              <div className="stat-value">{stats.max > 0 ? formatCurrency(stats.max) : '-'}</div>
              <div className="stat-subtext">Pic historique enregistré</div>
            </div>

            <div className="card stat-card animate-fade-in" style={{ borderLeft: '4px solid #F59E0B' }}>
              <div className="stat-label" style={{ color: '#F59E0B' }}>
                <SlidersHorizontal size={16} />
                <span>Prix Moyen</span>
              </div>
              <div className="stat-value">{stats.average > 0 ? formatCurrency(stats.average) : '-'}</div>
              <div className="stat-subtext">Sur la base de {entries.length} relevé(s)</div>
            </div>
          </div>

          {/* Section Graphique */}
          <div className="chart-section animate-fade-in">
            <h2>Évolution des prix par enseigne</h2>
            {entries.length === 0 ? (
              <div className="card text-center" style={{ padding: '3rem 1.5rem', color: 'hsl(var(--muted-foreground))' }}>
                Ajoutez des relevés de prix pour générer le graphique d'évolution historique.
              </div>
            ) : (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.6)" />
                    <XAxis
                      dataKey="date"
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `${value} €`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        color: 'hsl(var(--foreground))',
                        borderRadius: 'var(--radius)',
                        boxShadow: 'var(--shadow-lg)',
                      }}
                      formatter={(value: any) => [`${value.toFixed(2)} €`, '']}
                    />
                    <Legend />
                    {uniqueStores.map((store, index) => (
                      <Line
                        key={store}
                        type="monotone"
                        dataKey={store}
                        name={store}
                        stroke={STORE_COLORS[index % STORE_COLORS.length]}
                        activeDot={{ r: 8 }}
                        strokeWidth={2.5}
                        connectNulls={true} // Relie les points si le magasin n'a pas été visité à cette date
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Section Tableau */}
          <div className="table-section animate-fade-in">
            <div className="table-header-row">
              <h2>Historique de saisie</h2>
            </div>

            {sortedEntries.length === 0 ? (
              <div className="card text-center" style={{ padding: '3rem 1.5rem', color: 'hsl(var(--muted-foreground))' }}>
                Aucun relevé enregistré pour le moment.
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th onClick={() => toggleSort('date')}>
                        <div className="th-content">
                          <Calendar size={16} />
                          Date
                          {sortKey === 'date' && (sortOrder === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />)}
                        </div>
                      </th>
                      <th onClick={() => toggleSort('store')}>
                        <div className="th-content">
                          Magasin / Enseigne
                          {sortKey === 'store' && (sortOrder === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />)}
                        </div>
                      </th>
                      <th onClick={() => toggleSort('price')}>
                        <div className="th-content">
                          Prix relevé
                          {sortKey === 'price' && (sortOrder === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />)}
                        </div>
                      </th>
                      <th style={{ textAlign: 'right', cursor: 'default' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedEntries.map((entry) => (
                      <tr key={entry.id}>
                        <td>{formatDateFr(entry.date)}</td>
                        <td style={{ fontWeight: 500 }}>{entry.store}</td>
                        <td style={{ fontWeight: 600, color: 'hsl(var(--primary))' }}>
                          {formatCurrency(entry.price)}
                          <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'hsl(var(--muted-foreground))', marginLeft: '2px' }}>
                            {getUnitSymbol(product?.unit)}
                          </span>
                        </td>
                        <td className="table-actions">
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '6px' }}
                            onClick={() => handleOpenEditModal(entry)}
                            title="Modifier le relevé"
                            aria-label="Modifier le relevé"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '6px', color: 'hsl(var(--destructive))' }}
                            onClick={() => handleDeleteEntry(entry.id)}
                            title="Supprimer le relevé"
                            aria-label="Supprimer le relevé"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Modale de gestion des relevés */}
      {product && (
        <PriceEntryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleModalSubmit}
          entry={editingEntry}
          unitSymbol={getUnitSymbol(product.unit)}
          existingStores={existingStores}
        />
      )}
    </div>
  );
};

export default ProductDetail;
