import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import { ArrowLeft, Layers, Trophy, Plus, X, Users, Calendar, MapPin, Award, Star } from 'lucide-react';
import { getApiUrl } from '../utils/apiConfig';

export default function LeagueDetails({ leagueId, navigateTo }) {
  const { user, token } = useAuth();
  const { showAlert } = useModal();
  const [liga, setLiga] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Add championship modal
  const [showAddChamp, setShowAddChamp] = useState(false);
  const [myCampeonatos, setMyCampeonatos] = useState([]);
  
  // Register points modal
  const [showRegisterPoints, setShowRegisterPoints] = useState(false);
  const [rpUsuarioId, setRpUsuarioId] = useState('');
  const [rpCampeonatoId, setRpCampeonatoId] = useState('');
  const [rpPontos, setRpPontos] = useState('');
  const [rpColocacao, setRpColocacao] = useState('');

  const isCreator = liga?.criador_id === user?.id;

  const fetchLiga = async () => {
    try {
      const res = await fetch(getApiUrl(`/api/leagues/${leagueId}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLiga(data);
      } else {
        showAlert('ERRO', 'Liga não encontrada.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRanking = async () => {
    try {
      const res = await fetch(getApiUrl(`/api/leagues/${leagueId}/ranking`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRanking(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyCampeonatos = async () => {
    try {
      const res = await fetch(getApiUrl('/api/championships'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyCampeonatos(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLiga();
    fetchRanking();
  }, [leagueId]);

  const handleAddChampionship = async (campId) => {
    try {
      const res = await fetch(getApiUrl(`/api/leagues/${leagueId}/championships`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ campeonato_id: campId })
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Campeonato adicionado à liga!');
        fetchLiga();
        setShowAddChamp(false);
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao adicionar campeonato.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  const handleRemoveChampionship = async (campId) => {
    try {
      const res = await fetch(getApiUrl(`/api/leagues/${leagueId}/championships/${campId}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Campeonato removido da liga!');
        fetchLiga();
        fetchRanking();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao remover campeonato.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterPoints = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(getApiUrl(`/api/leagues/${leagueId}/register-points`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          usuario_id: parseInt(rpUsuarioId),
          campeonato_id: parseInt(rpCampeonatoId),
          pontos: parseInt(rpPontos),
          colocacao: rpColocacao ? parseInt(rpColocacao) : null
        })
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Pontuação registrada!');
        setShowRegisterPoints(false);
        setRpUsuarioId('');
        setRpCampeonatoId('');
        setRpPontos('');
        setRpColocacao('');
        fetchRanking();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao registrar pontos.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'var(--font-mono)' }}>
        CARREGANDO...
      </div>
    );
  }

  if (!liga) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Liga não encontrada.</p>
        <button onClick={() => navigateTo('dashboard')} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>
    );
  }

  // Gather unique dancers from pontuacoes for the register points dropdown
  const allDancersInLeague = [];
  const seenIds = new Set();
  (liga.pontuacoes || []).forEach(p => {
    if (p.dancarinoLiga && !seenIds.has(p.dancarinoLiga.id)) {
      seenIds.add(p.dancarinoLiga.id);
      allDancersInLeague.push(p.dancarinoLiga);
    }
  });

  const campeonatosNaLiga = (liga.campeonatosVinculados || []).map(lc => lc.Campeonato).filter(Boolean);
  const campIdsNaLiga = campeonatosNaLiga.map(c => c.id);

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button
          onClick={() => navigateTo('dashboard')}
          className="btn btn-secondary"
          style={{ padding: '0.5rem 0.75rem' }}
        >
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
            <Layers size={28} style={{ color: 'var(--color-primary)' }} />
            <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', letterSpacing: '0.02em' }}>
              {liga.nome}
            </h1>
            <span style={{
              fontSize: '0.7rem',
              fontWeight: 'bold',
              backgroundColor: liga.status === 'ativa' ? '#1a3a1a' : '#2a2a2a',
              color: liga.status === 'ativa' ? 'var(--color-success)' : '#8e8e93',
              padding: '3px 8px',
              borderRadius: '4px',
              textTransform: 'uppercase'
            }}>
              {liga.status}
            </span>
          </div>
          {liga.descricao && (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{liga.descricao}</p>
          )}
          <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {liga.data_inicio && <span>Início: {liga.data_inicio}</span>}
            {liga.data_fim && <span>Fim: {liga.data_fim}</span>}
            <span>Criador: {liga.criadorLiga?.nome}</span>
          </div>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-2" style={{ gap: '2rem', alignItems: 'start' }}>
        {/* Left: Campeonatos */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem' }}>
              <Trophy size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem' }} />
              CAMPEONATOS ({campeonatosNaLiga.length})
            </h3>
            {isCreator && (
              <button
                onClick={() => { setShowAddChamp(true); fetchMyCampeonatos(); }}
                className="btn btn-primary"
                style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
              >
                <Plus size={14} /> Adicionar
              </button>
            )}
          </div>

          {campeonatosNaLiga.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              Nenhum campeonato vinculado. {isCreator ? 'Adicione campeonatos a esta liga.' : ''}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {campeonatosNaLiga.map((camp) => (
                <div key={camp.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{camp.nome}</h4>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      <span><Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {camp.data}</span>
                      <span><MapPin size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {camp.local}</span>
                      <span><Award size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {camp.tipo_danca}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 'bold',
                      backgroundColor: camp.status === 'aberto' ? '#1a3a1a' : camp.status === 'finalizado' ? '#2a2a2a' : '#1a2a3a',
                      color: camp.status === 'aberto' ? 'var(--color-success)' : camp.status === 'finalizado' ? '#8e8e93' : 'var(--color-info)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      textTransform: 'uppercase'
                    }}>
                      {camp.status}
                    </span>
                    {isCreator && (
                      <button
                        onClick={() => handleRemoveChampionship(camp.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--color-danger)',
                          cursor: 'pointer',
                          padding: '2px'
                        }}
                        title="Remover da liga"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Ranking */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem' }}>
              <Star size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem' }} />
              RANKING ACUMULADO
            </h3>
            {isCreator && (
              <button
                onClick={() => setShowRegisterPoints(true)}
                className="btn btn-primary"
                style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
              >
                <Plus size={14} /> Registrar Pontos
              </button>
            )}
          </div>

          {ranking.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              Nenhuma pontuação registrada ainda.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {ranking.map((entry, idx) => (
                <div
                  key={entry.usuario_id}
                  className="card"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.75rem 1rem',
                    border: idx < 3 ? `1px solid ${idx === 0 ? 'var(--color-primary)' : idx === 1 ? '#c0c0c0' : '#cd7f32'}` : '1px solid var(--border-light)'
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    backgroundColor: idx === 0 ? 'var(--color-primary)' : idx === 1 ? '#c0c0c0' : idx === 2 ? '#cd7f32' : 'var(--border-medium)',
                    color: idx < 3 ? '#000' : 'var(--text-primary)'
                  }}>
                    {idx + 1}
                  </div>
                  {entry.dancarinoLiga?.foto_url ? (
                    <img
                      src={entry.dancarinoLiga.foto_url}
                      alt=""
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--border-medium)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)'
                    }}>
                      <Users size={16} />
                    </div>
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                      {entry.dancarinoLiga?.nome_artistico || entry.dancarinoLiga?.nome}
                    </div>
                    {entry.dancarinoLiga?.crew_grupo && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {entry.dancarinoLiga.crew_grupo}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                      {entry.dataValues?.total_pontos || entry.total_pontos || 0}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      {entry.dataValues?.campeonatos_participados || entry.campeonatos_participados || 0} camp.
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Detailed Points Breakdown */}
          {(liga.pontuacoes || []).length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <h4 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
                DETALHAMENTO DE PONTOS
              </h4>
              <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-light)' }}>
                      <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '600' }}>Dançarino</th>
                      <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '600' }}>Campeonato</th>
                      <th style={{ padding: '0.6rem 0.75rem', textAlign: 'center', color: 'var(--text-secondary)', fontWeight: '600' }}>Colocação</th>
                      <th style={{ padding: '0.6rem 0.75rem', textAlign: 'right', color: 'var(--text-secondary)', fontWeight: '600' }}>Pontos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(liga.pontuacoes || []).map((p) => (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '0.5rem 0.75rem' }}>
                          {p.dancarinoLiga?.nome_artistico || p.dancarinoLiga?.nome || `ID: ${p.usuario_id}`}
                        </td>
                        <td style={{ padding: '0.5rem 0.75rem', color: 'var(--text-secondary)' }}>
                          {p.Campeonato?.nome || `ID: ${p.campeonato_id}`}
                        </td>
                        <td style={{ padding: '0.5rem 0.75rem', textAlign: 'center' }}>
                          {p.colocacao ? `${p.colocacao}º` : '-'}
                        </td>
                        <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                          {p.pontos}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Championship Modal */}
      {showAddChamp && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-medium)',
            borderRadius: '8px',
            padding: '2rem',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', marginBottom: '1.5rem' }}>
              ADICIONAR CAMPEONATO À LIGA
            </h3>
            {myCampeonatos.filter(c => !campIdsNaLiga.includes(c.id)).length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Todos os seus campeonatos já estão nesta liga, ou você não possui campeonatos.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                {myCampeonatos.filter(c => !campIdsNaLiga.includes(c.id)).map(camp => (
                  <div key={camp.id} className="card" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem 1rem'
                  }}>
                    <div>
                      <div style={{ fontWeight: '600' }}>{camp.nome}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{camp.data} · {camp.tipo_danca}</div>
                    </div>
                    <button
                      className="btn btn-primary"
                      style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}
                      onClick={() => handleAddChampionship(camp.id)}
                    >
                      <Plus size={14} /> Adicionar
                    </button>
                  </div>
                ))}
              </div>
            )}
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setShowAddChamp(false)}>
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* Register Points Modal */}
      {showRegisterPoints && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-medium)',
            borderRadius: '8px',
            padding: '2rem',
            maxWidth: '450px',
            width: '100%',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', marginBottom: '1.5rem' }}>
              REGISTRAR PONTUAÇÃO
            </h3>
            <form onSubmit={handleRegisterPoints}>
              <div className="form-group">
                <label className="form-label">ID do Dançarino</label>
                <input
                  type="number"
                  className="form-input"
                  value={rpUsuarioId}
                  onChange={(e) => setRpUsuarioId(e.target.value)}
                  placeholder="ID do usuário"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Campeonato</label>
                <select
                  className="form-input"
                  value={rpCampeonatoId}
                  onChange={(e) => setRpCampeonatoId(e.target.value)}
                  style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                  required
                >
                  <option value="">Selecione...</option>
                  {campeonatosNaLiga.map(c => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Pontos</label>
                <input
                  type="number"
                  className="form-input"
                  value={rpPontos}
                  onChange={(e) => setRpPontos(e.target.value)}
                  placeholder="Ex: 100"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Colocação (opcional)</label>
                <input
                  type="number"
                  className="form-input"
                  value={rpColocacao}
                  onChange={(e) => setRpColocacao(e.target.value)}
                  placeholder="Ex: 1, 2, 3..."
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowRegisterPoints(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Registrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
