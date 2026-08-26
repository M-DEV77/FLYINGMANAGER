import React from 'react';
import { Trophy, LayoutDashboard, ShieldAlert, LogOut, Settings, HelpCircle, Plus, Layers, Users, Trash2, DollarSign, Play, Tv, Award } from 'lucide-react';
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
        
        {(() => {
          let campId = null;
          if (currentPath.startsWith('#championship/') || currentPath.startsWith('#campeonato/')) {
            campId = currentPath.split('/')[1];
          } else if (currentPath.startsWith('#finance/')) {
            campId = currentPath.split('/')[1];
          } else if (currentPath.startsWith('#presenter/')) {
            campId = currentPath.split('/')[1];
          } else if (currentPath.startsWith('#telao/')) {
            campId = currentPath.split('/')[1];
          }

          if (!campId) return null;

          return (
            <nav className="fm-nav-menu" style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-light)' }}>
              <button onClick={() => { navigateTo(`championship/${campId}`); setTimeout(() => window.dispatchEvent(new CustomEvent('fm:open-permissions')), 300); }} className={`fm-nav-item`} style={{ color: 'var(--color-accent-purple)' }} title={!isOpen ? "Permissões" : undefined}>
                <span className="fm-nav-icon"><Users size={20} /></span>
                {isOpen && <span className="fm-nav-label">Permissões</span>}
              </button>
              <button onClick={() => { navigateTo(`championship/${campId}`); setTimeout(() => window.dispatchEvent(new CustomEvent('fm:delete-championship')), 300); }} className={`fm-nav-item text-danger`} title={!isOpen ? "Excluir" : undefined}>
                <span className="fm-nav-icon"><Trash2 size={20} /></span>
                {isOpen && <span className="fm-nav-label">Excluir</span>}
              </button>
              <button onClick={() => navigateTo(`finance/${campId}`)} className={`fm-nav-item ${currentPath.startsWith('#finance/') ? 'active' : ''}`} title={!isOpen ? "Financeiro" : undefined}>
                <span className="fm-nav-icon"><DollarSign size={20} /></span>
                {isOpen && <span className="fm-nav-label">Financeiro</span>}
              </button>
              <button onClick={() => navigateTo(`presenter/${campId}`)} className={`fm-nav-item ${currentPath.startsWith('#presenter/') ? 'active' : ''}`} title={!isOpen ? "Controle" : undefined}>
                <span className="fm-nav-icon"><Play size={20} /></span>
                {isOpen && <span className="fm-nav-label">Controle</span>}
              </button>
              <button onClick={() => window.open(`${window.location.origin}${window.location.pathname}#telao/${campId}`, '_blank')} className="fm-nav-item" title={!isOpen ? "Telão" : undefined}>
                <span className="fm-nav-icon"><Tv size={20} /></span>
                {isOpen && <span className="fm-nav-label">Telão</span>}
              </button>
              <button onClick={() => { navigateTo(`championship/${campId}`); setTimeout(() => window.dispatchEvent(new CustomEvent('fm:generate-bracket')), 300); }} className={`fm-nav-item`} style={{ color: 'var(--color-primary)' }} title={!isOpen ? "Iniciar Chaves" : undefined}>
                <span className="fm-nav-icon"><Award size={20} /></span>
                {isOpen && <span className="fm-nav-label">Iniciar Chaves</span>}
              </button>
            </nav>
          );
        })()}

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
