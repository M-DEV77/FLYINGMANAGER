import React from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';

export default function LeaguesTab({
  ligas,
  expandedLeagueId, setExpandedLeagueId,
  setConfirm,
  formatDate
}) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '16px', overflow: 'hidden'
    }}>
      {/* View Desktop - Tabela */}
      <div className="desktop-table-container">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
          <tr style={{ background: 'rgba(245,158,11,0.08)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            {['#', 'Nome', 'Criador', 'Status', 'Campeonatos', 'Início', 'Fim', 'Ação'].map(h => (
              <th key={h} style={{ padding: '0.9rem 1rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--color-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '700' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ligas.map((l, i) => (
            <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.15s' }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              onMouseOut={e => e.currentTarget.style.background = 'transparent'}
            >
              <td style={{ padding: '0.85rem 1rem', color: '#555', fontSize: '0.8rem' }}>{i + 1}</td>
              <td style={{ padding: '0.85rem 1rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.9rem' }}>{l.nome}</td>
              <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>
                {l.criadorLiga?.nome || '—'}<br />
                <span style={{ fontSize: '0.75rem', color: '#555' }}>{l.criadorLiga?.email}</span>
              </td>
              <td style={{ padding: '0.85rem 1rem' }}>
                <span style={{
                  backgroundColor: l.status === 'ativa' ? '#064e3b' : '#1e293b',
                  color: l.status === 'ativa' ? 'var(--color-success)' : '#94a3b8',
                  padding: '2px 8px', borderRadius: '20px',
                  fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase'
                }}>
                  {l.status || '—'}
                </span>
              </td>
              <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center' }}>
                {l.campeonatosVinculados?.length || 0}
              </td>
              <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{formatDate(l.data_inicio)}</td>
              <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{formatDate(l.data_fim)}</td>
              <td style={{ padding: '0.85rem 1rem' }}>
                <button
                  onClick={() => setConfirm({ type: 'league', id: l.id, nome: l.nome })}
                  style={{
                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                    borderRadius: '8px', padding: '0.35rem 0.65rem', cursor: 'pointer',
                    color: 'var(--color-danger-light)', display: 'flex', alignItems: 'center', gap: '0.35rem',
                    fontSize: '0.8rem', transition: 'background 0.2s'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
                  onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                >
                  <Trash2 size={13} /> Deletar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      {/* View Mobile - Accordion */}
      <div className="mobile-accordion-container" style={{ padding: '0.75rem', gap: '0.75rem' }}>
        {ligas.map((l, i) => {
          const isExpanded = expandedLeagueId === l.id;

          return (
            <div key={`mob-l-${l.id}`} style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '12px',
              overflow: 'hidden'
            }}>
              {/* Header (Título) */}
              <div
                onClick={() => setExpandedLeagueId(isExpanded ? null : l.id)}
                style={{
                  padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  cursor: 'pointer', userSelect: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#555', fontSize: '0.8rem' }}>#{i + 1}</span>
                  <span style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.95rem' }}>
                    {l.nome}
                  </span>
                </div>
                <ChevronDown size={18} color="#888" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </div>

              {/* Body (Detalhes) */}
              {isExpanded && (
                <div style={{
                  padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)',
                  display: 'flex', flexDirection: 'column', gap: '1rem',
                  background: 'rgba(0,0,0,0.1)'
                }}>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{
                          backgroundColor: l.status === 'ativa' ? '#064e3b' : '#1e293b',
                          color: l.status === 'ativa' ? 'var(--color-success)' : '#94a3b8',
                          padding: '2px 8px', borderRadius: '20px',
                          fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase'
                      }}>
                          {l.status || '—'}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: '#888' }}>
                          Campeonatos: <strong style={{ color: '#e2e8f0' }}>{l.campeonatosVinculados?.length || 0}</strong>
                      </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Criador</span>
                      <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{l.criadorLiga?.nome || '—'}</span>
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{l.criadorLiga?.email}</span>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Início</span>
                          <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{formatDate(l.data_inicio)}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Fim</span>
                          <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{formatDate(l.data_fim)}</span>
                        </div>
                    </div>
                  </div>
                  
                  {/* Ações */}
                  <div style={{ display: 'flex', flexDirection: 'column', marginTop: '0.5rem' }}>
                    <button
                      onClick={() => setConfirm({ type: 'league', id: l.id, nome: l.nome })}
                      style={{
                        background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                        borderRadius: '8px', padding: '0.6rem', cursor: 'pointer', color: 'var(--color-danger-light)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                        fontSize: '0.85rem', fontWeight: '600'
                      }}
                    >
                      <Trash2 size={15} /> Deletar Liga
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {ligas.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhuma liga encontrada.</div>
      )}
    </div>
  );
}
