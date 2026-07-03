import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, AlertCircle } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import './AuthPages.css';

export const RegisterForm: React.FC = () => {
  const { register, error, clearError } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    clearError();

    if (!username || !email || !password) {
      setValidationError('Veuillez remplir tous les champs.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Le mot de passe doit faire au moins 6 caractères.');
      return;
    }

    setLocalLoading(true);
    try {
      await register(email, password, username);
      navigate('/products');
    } catch (err) {
      // Géré par le contexte d'auth
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2 className="auth-title">Créer un compte</h2>
          <p className="auth-subtitle">Débutez votre suivi de prix personnalisé</p>
        </div>

        {(error || validationError) && (
          <div className="auth-error animate-fade-in">
            <AlertCircle size={18} />
            <span>{validationError || error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="label" htmlFor="username">Nom d'utilisateur</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <UserIcon size={18} style={{ position: 'absolute', left: '12px', color: 'hsl(var(--muted-foreground))' }} />
              <input
                id="username"
                type="text"
                className="input"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Votre prénom ou pseudo"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={localLoading}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label" htmlFor="email">Adresse Email</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', color: 'hsl(var(--muted-foreground))' }} />
              <input
                id="email"
                type="email"
                className="input"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="nom@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={localLoading}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label" htmlFor="password">Mot de passe</label>
            <div className="password-input-container">
              <Lock size={18} style={{ position: 'absolute', left: '12px', color: 'hsl(var(--muted-foreground))' }} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                placeholder="Min. 6 caractères"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={localLoading}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={localLoading}
          >
            {localLoading ? <div className="loader" style={{ width: '20px', height: '20px', borderTopColor: 'white' }}></div> : "S'inscrire"}
          </button>
        </form>

        <div className="auth-footer">
          Vous avez déjà un compte ?{' '}
          <Link to="/login" className="auth-link" onClick={clearError}>
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
