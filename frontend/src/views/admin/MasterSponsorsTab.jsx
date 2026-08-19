import React from 'react';
import { Crown, Edit, Trash2 } from 'lucide-react';

export default function MasterSponsorsTab({
  masterSponsors,
  newMaster, setNewMaster,
  handleCreateMasterSponsor,
  handleDeleteMasterSponsor,
  setEditingMaster,
  handleFileUpload
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,179,0,0.3)',
        borderRadius: '16px', padding: '1.5rem'
      }}>
        <h3 style={{ color: 'var(--color-primary)', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Crown size={18} /> Adicionar Novo Patrocinador Master Global
        </h3>
        <form onSubmit={handleCreateMasterSponsor} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Nome da Marca / Patrocinador</label>
            <input
              type="text"
              className="form-input"
              placeholder="Ex: Monster Energy, Nike, RedBull"
              value={newMaster.nome_social}
              onChange={e => setNewMaster({ ...newMaster, nome_social: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>URL ou Upload do Logo (Imagem)</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="file"
                accept="image/*"
                onChange={e => handleFileUpload(e, (url) => setNewMaster(prev => ({ ...prev, logo_url: url })))}
                style={{ fontSize: '0.75rem', color: '#ccc', width: '130px' }}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Ou insira URL do logo..."
                value={newMaster.logo_url}
                onChange={e => setNewMaster({ ...newMaster, logo_url: e.target.value })}
                style={{ flex: 1 }}
              />
            </div>
          </div>
          <div>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Link Social / Site</label>
            <input
              type="text"
              className="form-input"
              placeholder="https://siteoficial.com"
              value={newMaster.link_social}
              onChange={e => setNewMaster({ ...newMaster, link_social: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.65rem' }}>
              Cadastrar Patrocinador Master
            </button>
          </div>
        </form>
      </div>

      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '16px', overflow: 'hidden'
      }}>
        <div style={{ padding: '1rem 1.5rem', background: 'rgba(255,179,0,0.08)', borderBottom: '1px solid rgba(255,255,255,0.07)', color: 'var(--color-primary)', fontWeight: '700', fontSize: '0.9rem' }}>
          Patrocinadores Master Cadastrados ({masterSponsors.length}) — Exibidos em TODOS os campeonatos
        </div>
        {masterSponsors.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: '#666' }}>Nenhum patrocinador Master cadastrado ainda.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', padding: '1.25rem' }}>
            {masterSponsors.map(m => (
              <div key={m.id} style={{
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,179,0,0.3)',
                borderRadius: '12px',
                padding: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  {m.logo_url ? (
                    <img src={m.logo_url} alt={m.nome_social} style={{ width: '42px', height: '42px', borderRadius: '8px', objectFit: 'contain', backgroundColor: '#fff', padding: '2px' }} />
                  ) : (
                    <div style={{ width: '42px', height: '42px', borderRadius: '8px', backgroundColor: 'rgba(255,179,0,0.2)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                      {m.nome_social.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div style={{ color: '#ffffff', fontWeight: '700', fontSize: '0.95rem' }}>{m.nome_social}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-primary)', fontWeight: '700', textTransform: 'uppercase' }}>Selo Master Global</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <button
                    onClick={() => setEditingMaster({ ...m })}
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: '#fff',
                      borderRadius: '8px',
                      padding: '0.4rem 0.6rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    title="Editar Patrocinador Master"
                  >
                    <Edit size={15} />
                  </button>
                  <button
                    onClick={() => handleDeleteMasterSponsor(m.id)}
                    style={{
                      background: 'rgba(239,68,68,0.15)',
                      border: '1px solid rgba(239,68,68,0.3)',
                      color: 'var(--color-danger-light)',
                      borderRadius: '8px',
                      padding: '0.4rem 0.6rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    title="Excluir Patrocinador Master"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
