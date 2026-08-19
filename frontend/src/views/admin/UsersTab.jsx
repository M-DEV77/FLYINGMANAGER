import React from 'react';
import { Crown, ChevronDown, Trash2 } from 'lucide-react';

export default function UsersTab({
  usuarios,
  user,
  planChange, setPlanChange,
  roleChange, setRoleChange,
  handleChangeRole,
  handleUpdatePlan,
  setConfirm,
  expandedUserId, setExpandedUserId,
  RoleBadge,
  ROLE_LABELS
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
            {['#', 'Nome', 'E-mail', 'Role', 'Alterar Role', 'Plano Liberado', 'Ação'].map(h => (
              <th key={h} style={{ padding: '0.9rem 1rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--color-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '700' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u, i) => {
            const isSelf = u.id === user?.id;
            const isSuperAdmin = u.role === 'superadmin';
            const currentMax = planChange[u.id] !== undefined ? planChange[u.id] : (u.plano_max_chaveamento || 4);

            return (
              <tr key={u.id} style={{
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                background: isSelf ? 'rgba(245,158,11,0.05)' : 'transparent',
                transition: 'background 0.15s'
              }}
                onMouseOver={e => { if (!isSelf) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                onMouseOut={e => { if (!isSelf) e.currentTarget.style.background = 'transparent'; }}
              >
                <td style={{ padding: '0.85rem 1rem', color: '#555', fontSize: '0.8rem' }}>{i + 1}</td>
                <td style={{ padding: '0.85rem 1rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.9rem' }}>
                  {isSuperAdmin && <Crown size={12} color="var(--color-primary)" style={{ marginRight: '4px', verticalAlign: 'middle' }} />}
                  {u.nome}
                  {isSelf && <span style={{ marginLeft: '6px', fontSize: '0.7rem', color: 'var(--color-primary)' }}>(você)</span>}
                </td>
                <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{u.email}</td>
                <td style={{ padding: '0.85rem 1rem' }}><RoleBadge role={u.role} /></td>
                <td style={{ padding: '0.85rem 1rem' }}>
                  {!isSuperAdmin && !isSelf ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ position: 'relative' }}>
                        <select
                          value={roleChange[u.id] || u.role}
                          onChange={e => setRoleChange(prev => ({ ...prev, [u.id]: e.target.value }))}
                          style={{
                            background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '8px', padding: '0.35rem 2rem 0.35rem 0.6rem',
                            color: '#e2e8f0', fontSize: '0.8rem', cursor: 'pointer',
                            appearance: 'none', outline: 'none'
                          }}
                        >
                          {['creator', 'dancer', 'judge', 'dj', 'mc', 'production'].map(r => (
                            <option key={r} value={r} style={{ background: '#1a1a2e' }}>{ROLE_LABELS[r]?.label || r}</option>
                          ))}
                        </select>
                        <ChevronDown size={12} color="#888" style={{ position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      </div>
                      {roleChange[u.id] && roleChange[u.id] !== u.role && (
                        <button
                          onClick={() => handleChangeRole(u.id, roleChange[u.id])}
                          style={{
                            background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)',
                            borderRadius: '6px', padding: '0.3rem 0.75rem', cursor: 'pointer',
                            color: 'var(--color-accent-purple)', fontSize: '0.78rem', fontWeight: '700',
                            whiteSpace: 'nowrap', transition: 'background 0.2s'
                          }}
                          onMouseOver={e => e.currentTarget.style.background = 'rgba(167,139,250,0.3)'}
                          onMouseOut={e => e.currentTarget.style.background = 'rgba(167,139,250,0.15)'}
                        >
                          Salvar
                        </button>
                      )}
                    </div>
                  ) : (
                    <span style={{ color: '#555', fontSize: '0.8rem' }}>—</span>
                  )}
                </td>

                {/* Seletor de Plano Liberado */}
                <td style={{ padding: '0.85rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <select
                      value={currentMax}
                      onChange={e => {
                        const val = parseInt(e.target.value);
                        setPlanChange(prev => ({ ...prev, [u.id]: val }));
                        handleUpdatePlan(u.id, val);
                      }}
                      style={{
                        background: 'rgba(255,179,0,0.1)', border: '1px solid rgba(255,179,0,0.3)',
                        borderRadius: '8px', padding: '0.35rem 0.6rem',
                        color: 'var(--color-primary)', fontSize: '0.8rem', cursor: 'pointer',
                        outline: 'none', fontWeight: '600'
                      }}
                    >
                      <option value={4} style={{ background: '#1a1a2e' }}>Grátis (Chaveamento 4)</option>
                      <option value={8} style={{ background: '#1a1a2e' }}>R$ 200 (Chaveamento 8)</option>
                      <option value={16} style={{ background: '#1a1a2e' }}>R$ 450 (Chaveamento 16+)</option>
                      <option value={999} style={{ background: '#1a1a2e' }}>Ilimitado / Total</option>
                    </select>
                  </div>
                </td>

                <td style={{ padding: '0.85rem 1rem' }}>
                  {!isSuperAdmin && !isSelf ? (
                    <button
                      onClick={() => setConfirm({ type: 'user', id: u.id, nome: u.nome })}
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
                  ) : (
                    <span style={{ color: '#444', fontSize: '0.8rem' }}>Protegido</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>

      {/* View Mobile - Accordion */}
      <div className="mobile-accordion-container" style={{ padding: '0.75rem', gap: '0.75rem' }}>
        {usuarios.map((u, i) => {
          const isSelf = u.id === user?.id;
          const isSuperAdmin = u.role === 'superadmin';
          const currentMax = planChange[u.id] !== undefined ? planChange[u.id] : (u.plano_max_chaveamento || 4);
          const isExpanded = expandedUserId === u.id;

          return (
            <div key={`mob-${u.id}`} style={{
              background: isSelf ? 'rgba(245,158,11,0.05)' : 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '12px',
              overflow: 'hidden'
            }}>
              {/* Header (Título) */}
              <div
                onClick={() => setExpandedUserId(isExpanded ? null : u.id)}
                style={{
                  padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  cursor: 'pointer', userSelect: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#555', fontSize: '0.8rem' }}>#{i + 1}</span>
                  <span style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.95rem' }}>
                    {isSuperAdmin && <Crown size={12} color="var(--color-primary)" style={{ marginRight: '4px' }} />}
                    {u.nome}
                    {isSelf && <span style={{ marginLeft: '4px', fontSize: '0.7rem', color: 'var(--color-primary)' }}>(você)</span>}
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
                  {/* Email e Role */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{u.email}</div>
                    <RoleBadge role={u.role} />
                  </div>
                  
                  {/* Ações Administrativas */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                    {!isSuperAdmin && !isSelf ? (
                      <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <label style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Alterar Função</label>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                            <div style={{ position: 'relative', flex: 1 }}>
                              <select
                                value={roleChange[u.id] || u.role}
                                onChange={e => setRoleChange(prev => ({ ...prev, [u.id]: e.target.value }))}
                                style={{
                                  width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
                                  borderRadius: '8px', padding: '0.45rem 2rem 0.45rem 0.6rem',
                                  color: '#e2e8f0', fontSize: '0.85rem', cursor: 'pointer', appearance: 'none', outline: 'none'
                                }}
                              >
                                {['creator', 'dancer', 'judge', 'dj', 'mc', 'production'].map(r => (
                                  <option key={r} value={r} style={{ background: '#1a1a2e' }}>{ROLE_LABELS[r]?.label || r}</option>
                                ))}
                              </select>
                              <ChevronDown size={14} color="#888" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                            </div>
                            {roleChange[u.id] && roleChange[u.id] !== u.role && (
                              <button
                                onClick={() => handleChangeRole(u.id, roleChange[u.id])}
                                style={{
                                  background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)',
                                  borderRadius: '8px', padding: '0.45rem 0.75rem', cursor: 'pointer',
                                  color: 'var(--color-accent-purple)', fontSize: '0.8rem', fontWeight: '700'
                                }}
                              >
                                Salvar
                              </button>
                            )}
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <label style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Plano Liberado</label>
                          <select
                            value={currentMax}
                            onChange={e => {
                              const val = parseInt(e.target.value);
                              setPlanChange(prev => ({ ...prev, [u.id]: val }));
                              handleUpdatePlan(u.id, val);
                            }}
                            style={{
                              width: '100%', background: 'rgba(255,179,0,0.1)', border: '1px solid rgba(255,179,0,0.3)',
                              borderRadius: '8px', padding: '0.45rem 0.6rem', color: 'var(--color-primary)', fontSize: '0.85rem',
                              cursor: 'pointer', outline: 'none', fontWeight: '600'
                            }}
                          >
                            <option value={4} style={{ background: '#1a1a2e' }}>Grátis (Chaveamento 4)</option>
                            <option value={8} style={{ background: '#1a1a2e' }}>R$ 200 (Chaveamento 8)</option>
                            <option value={16} style={{ background: '#1a1a2e' }}>R$ 450 (Chaveamento 16+)</option>
                            <option value={999} style={{ background: '#1a1a2e' }}>Ilimitado / Total</option>
                          </select>
                        </div>

                        <button
                          onClick={() => setConfirm({ type: 'user', id: u.id, nome: u.nome })}
                          style={{
                            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                            borderRadius: '8px', padding: '0.6rem', cursor: 'pointer', color: 'var(--color-danger-light)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                            fontSize: '0.85rem', fontWeight: '600', marginTop: '0.5rem'
                          }}
                        >
                          <Trash2 size={15} /> Deletar Usuário
                        </button>
                      </>
                    ) : (
                      <div style={{ fontSize: '0.8rem', color: '#555', textAlign: 'center', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                        — Usuário Protegido —
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
