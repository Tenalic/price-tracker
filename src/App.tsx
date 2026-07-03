import React from 'react';
import { AuthProvider } from './features/auth/context/AuthContext';
import AppRouter from './router/AppRouter';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
};

export default App;
