export interface User {
  id: string;
  email: string;
  username: string;
}

export type UnitType = 'KG' | 'UNIT' | 'LITER';

export interface Category {
  id: string;
  name: string;
  icon: string;
  isCustom: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  unit: UnitType;
  lastPrice?: number;
  lastStore?: string;
  updatedAt: string; // ISO Date String
  createdAt?: string; // ISO Date String
}

export interface PriceEntry {
  id: string;
  productId: string;
  price: number;
  store: string;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO Date String
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  timestamp: string;
}
