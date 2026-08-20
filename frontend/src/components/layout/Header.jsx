import React, { useState, useEffect } from 'react';
import { Menu, User, Bell, Plus, Share2, Copy, Check, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Header({ toggleSidebar, currentPath }) {
  const { user } = useAuth();
  const [headerTab, setHeaderTab] = useState('profile');
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (currentPath !== '#portfolio' && currentPath !== '') {
      setHeaderTab('profile');
    }
  }, [currentPath]);

  const handleTabClick = (tab) => {
    setHeaderTab(tab);
    window.dispatchEvent(new CustomEvent('fm:action', { detail: `tab-${tab}` }));
  };

  // Link público do portfólio do usuário logado
  const shareUrl = user
    ? `${window.location.origin}${window.location.pathname}#p/${user.id}`
    : '';

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const temp = document.createElement('textarea');
        temp.value = shareUrl;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `Portfólio de ${user?.nome_artistico || user?.nome || 'atleta'} | FlyingManager`,
        text: 'Confira meu portfólio no FlyingManager!',
        url: shareUrl
      });
    } catch {
      // usuário cancelou o compartilhamento
    }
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

        {/* Partilhar Portfólio */}
        {user && (
          <button
            onClick={() => { setCopied(false); setShowShare(true); }}
            title="Partilhar portfólio"
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer',
              fontSize: '0.75rem', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#aaa',
              marginRight: '0.75rem'
            }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff'; }}
            onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#aaa'; }}
          >
            <Share2 size={14} /> <span className="btn-label">Partilhar</span>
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

      {/* ====== MODAL PARTILHAR PORTFÓLIO ====== */}
      {showShare && user && (
        <div onClick={() => setShowShare(false)} style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem', animation: 'fadeIn 0.2s ease'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'linear-gradient(145deg, #0f172a, #1e1b4b)',
            border: '1px solid rgba(167,139,250,0.3)',
            borderRadius: '20px', padding: '2rem',
            maxWidth: '480px', width: '100%',
            boxShadow: '0 30px 70px rgba(0,0,0,0.7)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '64px', height: '64px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-accent-purple), var(--color-accent-purple-dark))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1.25rem',
              boxShadow: '0 0 32px rgba(167,139,250,0.4)'
            }}>
              <Share2 size={26} color="#fff" />
            </div>

            <h2 style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent-purple)', marginBottom: '0.6rem', fontSize: '1.15rem', letterSpacing: '0.05em' }}>
              PARTILHAR PORTFÓLIO
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6, fontSize: '0.9rem' }}>
              Qualquer pessoa com este link verá suas fotos, conquistas, bio e contatos — sem precisar de login.
            </p>

            <div style={{
              display: 'flex', gap: '0.5rem', alignItems: 'center',
              background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px', padding: '0.5rem 0.5rem 0.5rem 0.85rem', marginBottom: '1rem'
            }}>
              <input
                readOnly
                value={shareUrl}
                onFocus={e => e.target.select()}
                style={{
                  flex: 1, minWidth: 0, background: 'transparent', border: 'none',
                  color: 'var(--text-primary)', fontSize: '0.8rem', outline: 'none',
                  fontFamily: 'var(--font-mono)'
                }}
              />
              <button onClick={handleCopyLink} style={{
                display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0,
                background: copied ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.08)',
                border: `1px solid ${copied ? 'rgba(74,222,128,0.4)' : 'rgba(255,255,255,0.15)'}`,
                color: copied ? 'var(--color-success)' : '#fff',
                borderRadius: '8px', padding: '0.45rem 0.75rem',
                cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700, transition: 'all 0.2s'
              }}>
                {copied ? <><Check size={13} /> Copiado</> : <><Copy size={13} /> Copiar</>}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Confira meu portfólio no FlyingManager: ${shareUrl}`)}`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  flex: 1, minWidth: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                  background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)',
                  borderRadius: '10px', padding: '0.6rem', color: 'var(--color-success)',
                  textDecoration: 'none', fontWeight: '700', fontSize: '0.82rem'
                }}>
                📱 WhatsApp
              </a>
              <a
                href={shareUrl} target="_blank" rel="noopener noreferrer"
                style={{
                  flex: 1, minWidth: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                  background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.25)',
                  borderRadius: '10px', padding: '0.6rem', color: 'var(--color-info-light)',
                  textDecoration: 'none', fontWeight: '700', fontSize: '0.82rem'
                }}>
                <ExternalLink size={14} /> Ver prévia
              </a>
              {typeof navigator !== 'undefined' && navigator.share && (
                <button onClick={handleNativeShare} style={{
                  flex: 1, minWidth: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '10px', padding: '0.6rem', color: '#fff',
                  cursor: 'pointer', fontWeight: '700', fontSize: '0.82rem'
                }}>
                  <Share2 size={14} /> Mais opções
                </button>
              )}
            </div>

            <button onClick={() => setShowShare(false)} className="btn btn-secondary" style={{ width: '100%' }}>
              Fechar
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
