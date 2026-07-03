import axios from 'axios';

// Mettre à false lorsque le backend Java est en cours d'exécution
export const USE_MOCKS = false;

// Simuler un léger délai réseau pour l'expérience UX (loaders)
export const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// URL de base de l'API (gérée via proxy Vite en local ou URL absolue en prod)
const API_BASE_URL = '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('price_tracker_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer globalement les erreurs HTTP (ex: 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si on reçoit un 401, on nettoie le token et on recharge pour rediriger (géré par AuthContext)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('price_tracker_token');
      // Pour éviter de bloquer l'application en boucle si la requête échoue sur /api/auth/me
      if (!error.config.url?.includes('/auth/me')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
export default api;
