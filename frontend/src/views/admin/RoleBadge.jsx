import React from 'react';

export const ROLE_LABELS = {
  superadmin: { label: 'Super Admin', color: 'var(--color-primary)', bg: 'rgba(245,158,11,0.15)' },
  creator: { label: 'Criador', color: 'var(--color-accent-purple)', bg: 'rgba(167,139,250,0.15)' },
  dancer: { label: 'Dançarino', color: 'var(--color-success)', bg: 'rgba(52,211,153,0.15)' },
  judge: { label: 'Jurado', color: 'var(--color-info-light)', bg: 'rgba(96,165,250,0.15)' },
  dj: { label: 'DJ', color: '#f472b6', bg: 'rgba(244,114,182,0.15)' },
  mc: { label: 'MC', color: 'var(--color-primary)', bg: 'rgba(251,146,60,0.15)' },
  production: { label: 'Produção', color: '#94a3b8', bg: 'rgba(148,163,184,0.15)' },
};

export default function RoleBadge({ role }) {
  const cfg = ROLE_LABELS[role] || { label: role, color: '#8e8e93', bg: 'rgba(142,142,147,0.15)' };
  return (
    <span style={{
      backgroundColor: cfg.bg,
      color: cfg.color,
      border: `1px solid ${cfg.color}44`,
      padding: '2px 8px',
      borderRadius: '20px',
      fontSize: '0.72rem',
      fontWeight: '700',
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap'
    }}>
      {cfg.label}
    </span>
  );
}
