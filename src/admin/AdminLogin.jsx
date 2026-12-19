import './admin.css';
import { useState } from 'react';
import { useAuth } from './AuthContext';

// Map usernames to emails (hidden from user)
const USERNAME_MAP = {
  'admin': 'admin@britomotors.com',
};

export default function AdminLogin() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const email = USERNAME_MAP[username.toLowerCase().trim()];
    if (!email) {
      setError('Usuário não encontrado');
      setLoading(false);
      return;
    }

    const { error } = await login(email, password);
    if (error) setError('Usuário ou senha incorretos');
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at top, rgba(212,175,55,0.1), transparent 45%), #070709',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: "'Inter', 'Montserrat', sans-serif"
    }}>
      <div style={{
        background: 'rgba(14,14,18,0.92)',
        border: '1px solid rgba(212,175,55,0.22)',
        borderRadius: '18px',
        padding: '44px 36px',
        width: '100%',
        maxWidth: '410px',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 24px 60px rgba(0,0,0,0.6)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase' }}>
            Brito <span style={{ color: '#D4AF37' }}>Motors</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginTop: '8px', letterSpacing: '2px', textTransform: 'uppercase' }}>Painel Admin</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Usuário</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              placeholder="admin"
              autoComplete="username"
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none',
                boxSizing: 'border-box',
                fontFamily: "'Montserrat', sans-serif",
                transition: 'border 0.3s'
              }}
              onFocus={e => e.target.style.borderColor = '#D4AF37'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>Senha</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none',
                boxSizing: 'border-box',
                fontFamily: "'Montserrat', sans-serif",
                transition: 'border 0.3s'
              }}
              onFocus={e => e.target.style.borderColor = '#D4AF37'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          {error && (
            <p style={{ color: '#ff4d4d', fontSize: '0.8rem', marginBottom: '15px', textAlign: 'center' }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="admin-btn-primary"
            style={{ width: '100%', padding: '13px', fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}
          >
            {loading ? 'Entrando...' : 'Entrar no Painel'}
          </button>
        </form>
      </div>
    </div>
  );
}
