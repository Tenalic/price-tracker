import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, LogOut, Sun, Moon, User as UserIcon } from 'lucide-react';
import useAuth from '../features/auth/hooks/useAuth';
import useTheme from '../hooks/useTheme';
import './MainLayout.css';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="main-layout">
      <header className="layout-header glass">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <Link to="/" className="logo-container">
            <TrendingUp className="logo-icon" size={26} strokeWidth={2.5} />
            <span>Price<span className="logo-text-gradient">Tracker</span></span>
          </Link>

          <div className="header-actions">
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn btn-ghost"
              aria-label="Changer de thème"
              title="Changer de thème"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {user && (
              <>
                <div className="user-badge">
                  <div className="user-avatar" title={user.username}>
                    {getInitials(user.username)}
                  </div>
                  <span>{user.username}</span>
                </div>

                <button
                  onClick={handleLogout}
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'hsl(var(--destructive))', padding: '0.5rem' }}
                  title="Se déconnecter"
                  aria-label="Se déconnecter"
                >
                  <LogOut size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="layout-content">
        <div className="container animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
