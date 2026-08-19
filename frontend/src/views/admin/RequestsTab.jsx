import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

export default function RequestsTab({
  solicitacoes,
  handleRespondRequest,
  RoleBadge
}) {
  return (
    <div>
      {solicitacoes.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhuma solicitação encontrada.</div>
      )}
      {solicitacoes.map(s => {
        const u = s.solicitanteCreator;
        const isPendente = s.status === 'pendente';
        return (
          <div key={s.id} style={{
            background: 'rgba(255,255,255,0.03)',
            border: isPendente ? '1px solid rgba(251,146,60,0.35)' : '1px solid rgba(255,255,255,0.07)',
            borderRadius: '14px', padding: '1.5rem',
            display: 'flex', flexDirection: 'column', gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ color: '#e2e8f0', fontWeight: '700', fontSize: '1rem' }}>{u?.nome || '—'}</span>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{u?.email}</span>
                <span style={{ color: '#64748b', fontSize: '0.8rem' }}>Perfil atual: <RoleBadge role={u?.role} /></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(s.createdAt).toLocaleDateString('pt-BR')}</span>
                <span style={{
                  padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase',
                  background: isPendente ? 'rgba(251,146,60,0.15)' : s.status === 'aprovado' ? 'rgba(52,211,153,0.15)' : 'rgba(239,68,68,0.15)',
                  color: isPendente ? 'var(--color-primary)' : s.status === 'aprovado' ? 'var(--color-success)' : 'var(--color-danger-light)',
                  border: `1px solid ${isPendente ? 'var(--color-primary)' : s.status === 'aprovado' ? 'var(--color-success)' : 'var(--color-danger-light)'}44`
                }}>
                  {s.status}
                </span>
              </div>
            </div>

            {s.mensagem && (
              <div style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px', padding: '0.85rem',
                color: '#cbd5e1', fontSize: '0.875rem', lineHeight: 1.6,
                fontStyle: 'italic'
              }}>
                “{s.mensagem}”
              </div>
            )}

            {isPendente && (
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={() => handleRespondRequest(s.id, 'aprovar')}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                    background: 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(16,185,129,0.15))',
                    border: '1px solid rgba(52,211,153,0.4)', borderRadius: '10px',
                    padding: '0.65rem', color: 'var(--color-success)', fontWeight: '700',
                    cursor: 'pointer', fontSize: '0.9rem', transition: 'background 0.2s'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(52,211,153,0.3)'}
                  onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(16,185,129,0.15))'}
                >
                  <CheckCircle size={16} /> Aprovar como Criador
                </button>
                <button
                  onClick={() => handleRespondRequest(s.id, 'rejeitar')}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: '10px', padding: '0.65rem', color: 'var(--color-danger-light)',
                    fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem', transition: 'background 0.2s'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
                  onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                >
                  <XCircle size={16} /> Rejeitar
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
