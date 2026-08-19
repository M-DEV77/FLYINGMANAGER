import React from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';

export default function ChampionshipsTab({
  campeonatos,
  expandedChampId, setExpandedChampId,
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
            {['#', 'Nome', 'Criador', 'Tipo de Dança', 'Data', 'Local', 'Ação'].map(h => (
              <th key={h} style={{ padding: '0.9rem 1rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--color-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '700' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {campeonatos.map((c, i) => (
            <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.15s' }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              onMouseOut={e => e.currentTarget.style.background = 'transparent'}
            >
              <td style={{ padding: '0.85rem 1rem', color: '#555', fontSize: '0.8rem' }}>{i + 1}</td>
              <td style={{ padding: '0.85rem 1rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.9rem' }}>{c.nome}</td>
              <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>
                {c.criador?.nome || '—'}<br />
                <span style={{ fontSize: '0.75rem', color: '#555' }}>{c.criador?.email}</span>
              </td>
              <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{c.tipo_danca || '—'}</td>
              <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{formatDate(c.data)}</td>
              <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{c.local || '—'}</td>
              <td style={{ padding: '0.85rem 1rem' }}>
                <button
                  onClick={() => setConfirm({ type: 'championship', id: c.id, nome: c.nome })}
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
        {campeonatos.map((c, i) => {
          const isExpanded = expandedChampId === c.id;

          return (
            <div key={`mob-c-${c.id}`} style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '12px',
              overflow: 'hidden'
            }}>
              {/* Header (Título) */}
              <div
                onClick={() => setExpandedChampId(isExpanded ? null : c.id)}
                style={{
                  padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  cursor: 'pointer', userSelect: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#555', fontSize: '0.8rem' }}>#{i + 1}</span>
                  <span style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.95rem' }}>
                    {c.nome}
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
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Criador</span>
                      <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{c.criador?.nome || '—'}</span>
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{c.criador?.email}</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Tipo de Dança</span>
                      <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{c.tipo_danca || '—'}</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Data</span>
                      <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{formatDate(c.data)}</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Local</span>
                      <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{c.local || '—'}</span>
                    </div>
                  </div>
                  
                  {/* Ações */}
                  <div style={{ display: 'flex', flexDirection: 'column', marginTop: '0.5rem' }}>
                    <button
                      onClick={() => setConfirm({ type: 'championship', id: c.id, nome: c.nome })}
                      style={{
                        background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                        borderRadius: '8px', padding: '0.6rem', cursor: 'pointer', color: 'var(--color-danger-light)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                        fontSize: '0.85rem', fontWeight: '600'
                      }}
                    >
                      <Trash2 size={15} /> Deletar Campeonato
                    </button>
                  </div>

                </div>
              )}
            </div>
          );
        })}
      </div>
      {campeonatos.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhum campeonato encontrado.</div>
      )}
    </div>
  );
}
