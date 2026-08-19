import React from 'react';
import { Trophy, LayoutDashboard, ShieldAlert, LogOut, Settings, HelpCircle, Plus, Layers } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, toggleSidebar, navigateTo, currentPath }) {
  const { user, logout } = useAuth();

  const handleNavigation = (path) => {
    if (window.innerWidth <= 768 && isOpen) {
      toggleSidebar(); // Close mobile sidebar on navigation
    }
    navigateTo(path);
  };

  const handleAction = (actionId) => {
    if (window.innerWidth <= 768 && isOpen) {
      toggleSidebar();
    }
    // Se não estiver no dashboard, navega e dispara com delay
    if (currentPath !== '#portfolio' && currentPath !== '') {
      navigateTo('portfolio');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('fm:action', { detail: actionId }));
      }, 300);
    } else {
      window.dispatchEvent(new CustomEvent('fm:action', { detail: actionId }));
    }
  };

  const navItems = [
    { name: 'Portfólio', path: 'portfolio', icon: <LayoutDashboard size={20} /> }
  ];

  if (user?.role === 'creator' || user?.role === 'superadmin') {
    navItems.push({ name: 'Eventos', path: 'events', icon: <Trophy size={20} /> });
    navItems.push({ name: 'Ligas', path: 'leagues', icon: <Layers size={20} /> });
  }

  return (
    <aside className={`fm-sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="fm-sidebar-header">
        <div className="fm-logo-container" onClick={() => handleNavigation('portfolio')} style={{ cursor: 'pointer' }}>
          <Trophy size={28} className="fm-logo-icon" />
          {isOpen && (
            <span className="fm-logo-text">
              FLYING<span>MANAGER</span>
            </span>
          )}
        </div>
      </div>

      <div className="fm-sidebar-content">
        <nav className="fm-nav-menu">
          {navItems.map((item) => (
            <button
              key={item.path}
              className={`fm-nav-item ${currentPath === `#${item.path}` || currentPath === '' && item.path === 'portfolio' ? 'active' : ''}`}
              onClick={() => handleNavigation(item.path)}
              title={!isOpen ? item.name : undefined}
            >
              <span className="fm-nav-icon">{item.icon}</span>
              {isOpen && <span className="fm-nav-label">{item.name}</span>}
            </button>
          ))}
          
          {/* Ações (Disparam eventos capturados pelo Dashboard) */}
        </nav>

        {/* Em telas mobile, os dropdowns Eventos/Configuração do Admin migram para cá */}
        <div id="admin-tabs-portal-mobile" className="fm-sidebar-admin-portal"></div>
      </div>

      <div className="fm-sidebar-footer">
        <nav className="fm-nav-menu">
          <button 
            className="fm-nav-item text-danger" 
            onClick={logout}
            title={!isOpen ? 'Sair' : undefined}
          >
            <span className="fm-nav-icon"><LogOut size={20} /></span>
            {isOpen && <span className="fm-nav-label">Sair</span>}
          </button>
        </nav>
      </div>
    </aside>
  );
}
