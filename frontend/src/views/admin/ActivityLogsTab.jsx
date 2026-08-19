import React from 'react';
import { Filter, ChevronDown } from 'lucide-react';
import RoleBadge from './RoleBadge';

export default function ActivityLogsTab({
  logStats, logs, logsLoading, logsTotal, logsPage, logsPages,
  logFilterAction, setLogFilterAction,
  logFilterUser, setLogFilterUser,
  logFilterDateFrom, setLogFilterDateFrom,
  logFilterDateTo, setLogFilterDateTo,
  fetchLogs, handleClearOldLogs,
  expandedLogId, setExpandedLogId
}) {
  return (
    <div>
      {/* Stats cards */}
      {logStats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem 1.25rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total de Ações</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--color-primary)', marginTop: '0.2rem' }}>{logStats.total}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem 1.25rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ações Hoje</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--color-success)', marginTop: '0.2rem' }}>{logStats.hoje}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem 1.25rem', gridColumn: 'span 2' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Top Usuários Ativos</div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {logStats.top_users?.map((u, idx) => (
                <span key={idx} style={{ fontSize: '0.78rem', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '6px', color: '#cbd5e1' }}>
                  {u.usuario_nome} ({u.total})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem', marginBottom: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text" placeholder="Filtrar ação (ex: LOGIN)..."
          value={logFilterAction} onChange={e => setLogFilterAction(e.target.value)}
          style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', flex: 1, minWidth: '150px' }}
        />
        <input
          type="text" placeholder="Filtrar usuário..."
          value={logFilterUser} onChange={e => setLogFilterUser(e.target.value)}
          style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', flex: 1, minWidth: '150px' }}
        />
        <input
          type="date" value={logFilterDateFrom} onChange={e => setLogFilterDateFrom(e.target.value)}
          style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem' }}
        />
        <input
          type="date" value={logFilterDateTo} onChange={e => setLogFilterDateTo(e.target.value)}
          style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem' }}
        />
        <button onClick={() => fetchLogs(1)} style={{ background: 'var(--color-primary)', color: '#000', border: 'none', borderRadius: '8px', padding: '0.4rem 0.85rem', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer' }}>
          <Filter size={13} style={{ display: 'inline', marginRight: '4px' }} /> Filtrar
        </button>
        <button onClick={handleClearOldLogs} style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--color-danger-light)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '0.4rem 0.85rem', fontWeight: '600', fontSize: '0.82rem', cursor: 'pointer', marginLeft: 'auto' }}>
          Limpar Logs antigos (&gt;30d)
        </button>
      </div>

      {/* Tabela de logs */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' }}>
        {/* View Desktop - Tabela */}
        <div className="desktop-table-container">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
            <tr style={{ background: 'rgba(245,158,11,0.08)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              {['Data / Hora', 'Usuário', 'Role', 'Ação', 'Entidade', 'IP'].map(h => (
                <th key={h} style={{ padding: '0.8rem 1rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--color-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '700' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {logs.map((lg) => (
              <tr key={lg.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                  {new Date(lg.created_at).toLocaleString('pt-BR')}
                </td>
                <td style={{ padding: '0.75rem 1rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.85rem' }}>
                  {lg.usuario_nome || 'Anônimo'}
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  {lg.usuario_role ? <RoleBadge role={lg.usuario_role} /> : <span style={{ color: '#555', fontSize: '0.75rem' }}>—</span>}
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span style={{ background: 'rgba(245,158,11,0.12)', color: 'var(--color-primary)', border: '1px solid rgba(245,158,11,0.3)', padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>
                    {lg.action}
                  </span>
                </td>
                <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.8rem' }}>
                  {lg.entity_type ? `${lg.entity_type} ${lg.entity_id ? `#${lg.entity_id}` : ''}` : '—'}
                </td>
                <td style={{ padding: '0.75rem 1rem', color: '#64748b', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                  {lg.ip || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        {/* View Mobile - Accordion */}
        <div className="mobile-accordion-container" style={{ padding: '0.75rem', gap: '0.75rem' }}>
          {logs.map((lg) => {
            const isExpanded = expandedLogId === lg.id;

            return (
              <div key={`mob-lg-${lg.id}`} style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '12px',
                overflow: 'hidden'
              }}>
                {/* Header (Título) */}
                <div
                  onClick={() => setExpandedLogId(isExpanded ? null : lg.id)}
                  style={{
                    padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    cursor: 'pointer', userSelect: 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ background: 'rgba(245,158,11,0.12)', color: 'var(--color-primary)', border: '1px solid rgba(245,158,11,0.3)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>
                      {lg.action}
                    </span>
                    <span style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.85rem' }}>
                      {lg.usuario_nome || 'Anônimo'}
                    </span>
                  </div>
                  <ChevronDown size={18} color="#888" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </div>

                {/* Body (Detalhes) */}
                {isExpanded && (
                  <div style={{
                    padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex', flexDirection: 'column', gap: '0.85rem',
                    background: 'rgba(0,0,0,0.1)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {lg.usuario_role ? <RoleBadge role={lg.usuario_role} /> : <span style={{ color: '#555', fontSize: '0.75rem' }}>—</span>}
                      <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{new Date(lg.created_at).toLocaleString('pt-BR')}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase' }}>Entidade</span>
                        <span style={{ color: '#e2e8f0', fontSize: '0.8rem' }}>{lg.entity_type ? `${lg.entity_type} ${lg.entity_id ? `#${lg.entity_id}` : ''}` : '—'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase' }}>IP</span>
                        <span style={{ color: '#64748b', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>{lg.ip || '—'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {logs.length === 0 && !logsLoading && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhum log de atividade encontrado.</div>
        )}
      </div>

      {/* Paginação */}
      {logsPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.25rem' }}>
          {Array.from({ length: logsPages }, (_, idx) => idx + 1).map(p => (
            <button
              key={p} onClick={() => fetchLogs(p)}
              style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', border: p === logsPage ? '1px solid var(--color-primary)' : '1px solid #334155', background: p === logsPage ? 'var(--color-primary)' : '#1e293b', color: p === logsPage ? '#000' : '#fff', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
