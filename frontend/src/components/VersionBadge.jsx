import React from 'react';

/**
 * Componente flutuante fixo no canto inferior direito
 * Exibe a versÃ£o da aplicaÃ§Ã£o e os crÃ©ditos do desenvolvedor BoxHoney - Marcelo OlÃ­mpio
 */
export default function VersionBadge() {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: '8px',
        right: '8px',
        zIndex: 99999,
        backgroundColor: 'rgba(10, 10, 10, 0.7)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(255, 179, 0, 0.25)',
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: '0.58rem',
        fontFamily: 'var(--font-mono, monospace)',
        padding: '2px 7px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        userSelect: 'none',
        pointerEvents: 'auto'
      }}
    >
      <span style={{ color: 'var(--color-primary)', fontWeight: '700' }}>ver 0.07</span>
      <span style={{ opacity: 0.4 }}>|</span>
      <a
        href="https://marceloolimpio.com.br"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}
      >
        BoxHoney Â© 2026
      </a>
    </div>
  );
}
