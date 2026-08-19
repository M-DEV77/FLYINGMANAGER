import React, { useState, useEffect } from 'react';
import { Menu, User, Bell, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Header({ toggleSidebar, currentPath }) {
  const { user } = useAuth();
  const [headerTab, setHeaderTab] = useState('profile');

  useEffect(() => {
    if (currentPath !== '#portfolio' && currentPath !== '') {
      setHeaderTab('profile');
    }
  }, [currentPath]);

  const handleTabClick = (tab) => {
    setHeaderTab(tab);
    window.dispatchEvent(new CustomEvent('fm:action', { detail: `tab-${tab}` }));
  };

  // Function to format the current path into a readable title
  const getPageTitle = () => {
    if (currentPath === '#portfolio' || currentPath === '') return 'PORTFÓLIO';
    if (currentPath.startsWith('#championship/')) return 'DETALHES DO CAMPEONATO';
    if (currentPath.startsWith('#finance/')) return 'FINANCEIRO';
    if (currentPath.startsWith('#judge/')) return 'PAINEL DO JURADO';
    if (currentPath.startsWith('#presenter/')) return 'PAINEL DO APRESENTADOR';
    if (currentPath.startsWith('#dancer/')) return 'PAINEL DO DANÇARINO';
    if (currentPath.startsWith('#mc/')) return 'PAINEL DO MC';
    if (currentPath.startsWith('#dj/')) return 'PAINEL DO DJ';
    if (currentPath.startsWith('#production/')) return 'PAINEL DA PRODUÇÃO';
    if (currentPath.startsWith('#league/')) return 'DETALHES DA LIGA';
    if (currentPath.startsWith('#admin')) return 'PAINEL ADMIN';
    return 'FLYINGMANAGER';
  };

  return (
    <header className="fm-header">
      <div className="fm-header-left" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <button className="fm-menu-toggle" onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
        <h1 className="fm-page-title">{getPageTitle()}</h1>
        <div id="admin-tabs-portal"></div>
      </div>

      <div className="fm-header-right">
        {currentPath === '#events' && (user?.role === 'creator' || user?.role === 'superadmin') && (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('fm:action', { detail: 'new-championship' }))}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer',
              fontSize: '0.75rem', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#aaa',
              marginRight: '0.5rem'
            }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff'; }}
            onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#aaa'; }}
          >
            <Plus size={14} /> <span className="btn-label">Novo Campeonato</span>
          </button>
        )}
        {currentPath === '#leagues' && (user?.role === 'creator' || user?.role === 'superadmin') && (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('fm:action', { detail: 'new-league' }))}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer',
              fontSize: '0.75rem', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#aaa',
              marginRight: '0.5rem'
            }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff'; }}
            onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#aaa'; }}
          >
            <Plus size={14} /> <span className="btn-label">Nova Liga</span>
          </button>
        )}
        {user && (
          <div 
            className="fm-user-profile" 
            style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
            onClick={() => {
              window.location.hash = 'portfolio';
              window.dispatchEvent(new CustomEvent('fm:action', { detail: 'tab-portfolio' }));
            }}
            onMouseOver={e => e.currentTarget.style.opacity = '0.7'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}
          >
            <div className="fm-user-info">
              <span className="fm-user-name" style={{ color: 'var(--color-primary)' }}>{user.nome || user.email}</span>
            </div>
            <div className="fm-user-avatar" style={{ color: 'var(--color-primary)' }}>
              <User size={20} />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
