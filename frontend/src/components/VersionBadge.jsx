import React from 'react';

/**
 * Componente flutuante fixo no canto inferior esquerdo
 * Exibe a versão 0.01 da aplicação e os créditos do desenvolvedor BoxHoney
 */
export default function VersionBadge() {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: '10px',
        left: '10px',
        zIndex: 99999,
        backgroundColor: 'rgba(10, 10, 10, 0.75)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 179, 0, 0.3)',
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: '0.72rem',
        fontFamily: 'var(--font-mono, monospace)',
        padding: '4px 10px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        userSelect: 'none',
        pointerEvents: 'none'
      }}
    >
      <span style={{ color: '#ffb300', fontWeight: '700' }}>ver 0.01</span>
      <span style={{ opacity: 0.5 }}>|</span>
      <span>Desenvolvido por: <strong style={{ color: '#ffffff' }}>BoxHoney</strong></span>
    </div>
  );
}
