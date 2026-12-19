import { useState } from 'react';
import { useAuth } from './AuthContext';
import { useSettings } from '../hooks/useSettings';
import CarManager from './pages/CarManager';
import BrandManager from './pages/BrandManager';
import SiteSettings from './pages/SiteSettings';
import PresentationManager from './pages/PresentationManager';
import { Car, Tag, Settings, LogOut, MonitorPlay, ExternalLink, Menu, X } from 'lucide-react';
import './admin.css';

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('cars');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const settings = useSettings();
  const logoMark = settings.favicon_url || settings.logo_url || '';

  const navItems = [
    { id: 'cars', label: 'Estoque', icon: Car },
    { id: 'brands', label: 'Marcas', icon: Tag },
    { id: 'presentation', label: 'Apresentação VIP', icon: MonitorPlay },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="adm-shell">
      {/* Mobile Top Bar */}
      <header className="adm-mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="adm-brand-mark" style={{ width: '34px', height: '34px', borderRadius: '9px' }}>
            {logoMark ? (
              <img src={logoMark} alt="Brito Motors" />
            ) : (
              <span style={{ color: 'var(--adm-gold)', fontWeight: 800, fontSize: '0.8rem' }}>BM</span>
            )}
          </div>
          <div>
            <div className="adm-brand-title" style={{ fontSize: '0.88rem' }}>
              Brito <span>Motors</span>
            </div>
            <div className="adm-brand-sub" style={{ marginTop: 0 }}>Painel Admin</div>
          </div>
        </div>
        <button
          type="button"
          className="adm-mobile-menu-btn"
          onClick={() => setMobileMenuOpen(prev => !prev)}
          aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="adm-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`adm-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="adm-brand">
          <div className="adm-brand-mark">
            {logoMark ? (
              <img src={logoMark} alt="Brito Motors" />
            ) : (
              <span style={{ color: 'var(--adm-gold)', fontWeight: 800, fontSize: '0.9rem' }}>BM</span>
            )}
          </div>
          <div>
            <h2 className="adm-brand-title">
              Brito <span>Motors</span>
            </h2>
            <p className="adm-brand-sub">Painel Admin</p>
          </div>
        </div>

        <div className="adm-nav-label">Gerenciamento</div>
        <nav className="adm-nav" aria-label="Menu administrativo">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`adm-nav-item ${active ? 'active' : ''}`}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.75} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="adm-sidebar-footer">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="adm-site-link"
          >
            <span>Abrir site ao vivo</span>
            <ExternalLink size={14} />
          </a>

          <div className="adm-user-card">
            <span className="adm-user-email" title={user?.email || ''}>
              {user?.email || 'admin'}
            </span>
            <button
              type="button"
              onClick={logout}
              className="adm-logout-btn"
              title="Sair do painel"
            >
              <LogOut size={14} />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="adm-main">
        {activeTab === 'cars' && <CarManager />}
        {activeTab === 'brands' && <BrandManager />}
        {activeTab === 'settings' && <SiteSettings />}
        {activeTab === 'presentation' && <PresentationManager />}
      </main>
    </div>
  );
}
