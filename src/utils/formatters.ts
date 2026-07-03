import { formatDistanceToNow, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

/**
 * Formate un nombre en devise Euro (ex: 2.5 => 2,50 €)
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
};

/**
 * Retourne la distance relative dans le temps (ex: "maj il y a 3 jours")
 * Gère le format ISO string ou Date.
 */
export const formatRelativeDate = (dateString?: string): string => {
  if (!dateString) return 'aucune mise à jour';
  try {
    const date = parseISO(dateString);
    return `maj ${formatDistanceToNow(date, { addSuffix: true, locale: fr })}`;
  } catch (error) {
    console.error("Format relative date failed", error);
    return 'date invalide';
  }
};

/**
 * Formate une date au format français lisible (ex: "01/02/2025")
 */
export const formatDateFr = (dateString: string): string => {
  if (!dateString) return '';
  try {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      // Si c'est déjà au format YYYY-MM-DD
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR').format(date);
  } catch (error) {
    return dateString;
  }
};
