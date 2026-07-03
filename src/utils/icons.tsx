import React from 'react';
import * as LucideIcons from 'lucide-react';

/**
 * Retourne le composant d'icône Lucide correspondant au nom passé en paramètre.
 * Si le nom n'est pas trouvé, retourne l'icône Tag par défaut.
 */
export const getCategoryIcon = (iconName: string, size = 20, className = ''): React.ReactNode => {
  // Mapper les noms en minuscules vers leur casse CamelCase Lucide
  const iconMap: Record<string, string> = {
    apple: 'Apple',
    leaf: 'Leaf',
    coffee: 'Coffee',
    soda: 'CupSoda',
    wine: 'Wine',
    shoppingbag: 'ShoppingBag',
    package: 'Package',
    drumstick: 'Drumstick',
    milk: 'Milk',
    wrench: 'Wrench',
    hammer: 'Hammer',
    carrot: 'Carrot',
    fish: 'Fish',
    bread: 'Croissant',
    tag: 'Tag',
    utensils: 'Utensils',
  };

  const resolvedName = iconMap[iconName.toLowerCase()] || 'Tag';
  
  // Récupérer le composant d'icône Lucide
  const IconComponent = (LucideIcons as any)[resolvedName] || LucideIcons.Tag;

  return <IconComponent size={size} className={className} />;
};

/**
 * Liste des icônes disponibles pour la sélection lors de la création de catégorie
 */
export const AVAILABLE_ICONS = [
  { name: 'apple', label: 'Pomme / Fruits' },
  { name: 'carrot', label: 'Carotte / Légumes' },
  { name: 'coffee', label: 'Café / Boisson' },
  { name: 'wine', label: 'Vin / Alcool' },
  { name: 'drumstick', label: 'Viande' },
  { name: 'fish', label: 'Poisson' },
  { name: 'bread', label: 'Boulangerie' },
  { name: 'milk', label: 'Laitage' },
  { name: 'wrench', label: 'Bricolage' },
  { name: 'shoppingbag', label: 'Épicerie' },
  { name: 'tag', label: 'Autre' },
];
