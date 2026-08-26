import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { ShieldAlert, User, Music, HelpCircle, Zap, Trophy } from 'lucide-react';
import { useModal } from '../context/ModalContext';
import { getImgUrl } from '../utils/imageUrl';
import { getApiUrl } from '../utils/apiConfig';

export default function Dancer({ championshipId }) {
  const { user, setUser, token } = useAuth();
  const socket = useSocket();
  const { showAlert } = useModal();

  const [activeBattle, setActiveBattle] = useState(null);
  const [roundNumber, setRoundNumber] = useState(1);
  const [timer, setTimer] = useState(0);
  const [musica, setMusica] = useState('');
  const [isFighting, setIsFighting] = useState(false);
  const [opponent, setOpponent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [championship, setChampionship] = useState(null);

  // Round notification banner
  const [roundNotification, setRoundNotification] = useState(null);

  // Navigation & Performance States
  const [activeTab, setActiveTab] = useState('arena');
  const [myPerformance, setMyPerformance] = useState(null);
  const [generalRank, setGeneralRank] = useState(null);

  // Edit Profile States
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [nome, setNome] = useState('');
  const [nomeArtistico, setNomeArtistico] = useState('');
  const [crewGrupo, setCrewGrupo] = useState('');
  const [idade, setIdade] = useState('');
  const [resumoArtistico, setResumoArtistico] = useState('');
  const [altura, setAltura] = useState('');
  const [peso, setPeso] = useState('');
  const [nacionalidade, setNacionalidade] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [updating, setUpdating] = useState(false);

  // 7 to Smoke states
  const [smokeState, setSmokeState] = useState(null);
  const [activeDancerId, setActiveDancerId] = useState(null);
  const [smokeGlobalTimer, setSmokeGlobalTimer] = useState(null);

  const fetchChampionshipDetails = async () => {
    try {
      const res = await fetch(getApiUrl(`/api/championships/${championshipId}`));
      if (res.ok) {
        const data = await res.json();
        setChampionship(data);

        // Se for 7 to smoke ou se houver batalha com detalhes
        const isSmokeFormat = 
          data.formato_disputa === '7_to_smoke' ||
          String(data.formato_disputa || '').toLowerCase().includes('smoke') ||
          String(data.nome || '').toLowerCase().includes('smoke');

        const smokeBattle = data.batalhas?.find(b => b.detalhes || b.fase === '7_to_smoke') || (isSmokeFormat ? data.batalhas?.[0] : null);
        if (smokeBattle && smokeBattle.detalhes) {
          try {
            const parsed = typeof smokeBattle.detalhes === 'string' ? JSON.parse(smokeBattle.detalhes) : smokeBattle.detalhes;
            setSmokeState(parsed);
            if (parsed.activeDancerId !== undefined) {
              setActiveDancerId(parsed.activeDancerId);
            }
          } catch (e) {
            console.error("Erro ao analisar detalhes 7 to smoke:", e);
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getParticipantDetails = (userId) => {
    const p = championship?.participantes?.find(part => String(part.usuario_id) === String(userId) || String(part.id) === String(userId));
    return {
      id: userId,
      nomeArtistico: p?.nome_artistico || p?.detalhesUsuario?.nome || 'Dançarino',
      crew: p?.crew_grupo || 'Solo / Sem Crew',
      fotoUrl: getImgUrl(p?.detalhesUsuario?.foto_url || '')
    };
  };

  const fetchPerformance = async () => {
    if (!token || !championshipId) return;
    try {
      const res = await fetch(getApiUrl(`/api/championships/${championshipId}/eliminatory-scoreboard`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const idx = data.findIndex(item => item.id === user.id);
        if (idx !== -1) {
          setMyPerformance(data[idx]);
          setGeneralRank(idx + 1);
        } else {
          setMyPerformance(null);
          setGeneralRank(null);
        }
      }
    } catch (err) {
      console.error("Erro ao buscar estatísticas de performance:", err);
    }
  };

  useEffect(() => {
    fetchChampionshipDetails();
    fetchPerformance();

    if (!socket || !championshipId) return;

    socket.emit('join_championship', {
      championshipId,
      userId: user?.id,
      role: 'dancarino'
    });

    // 7 to Smoke socket events
    socket.on('smoke_state_updated', ({ battleId, detalhes }) => {
      setSmokeState(detalhes);
    });

    socket.on('smoke_active_dancer_changed', ({ battleId, dancerId }) => {
      setActiveDancerId(dancerId);
    });

    socket.on('smoke_global_timer_started', ({ durationMinutes, startTime }) => {
      const msDuration = durationMinutes * 60 * 1000;
      const end = startTime + msDuration;
      
      const updateTimer = () => {
        const now = Date.now();
        const diff = Math.max(0, Math.floor((end - now) / 1000));
        setSmokeGlobalTimer(diff);
      };
      updateTimer();
      const timerInt = setInterval(updateTimer, 1000);
      return () => clearInterval(timerInt);
    });

    // Pre-round notification
    socket.on('round_notification', ({ battleId, roundNumber, dancer1Name, dancer2Name }) => {
      setRoundNotification({ battleId, roundNumber, dancer1Name, dancer2Name });
    });

    // Watch for round starting
    socket.on('round_started', ({ battleId, roundNumber, timerSeconds, musica }) => {
      setRoundNotification(null); // Clear notification when round starts
      setRoundNumber(roundNumber);
      setTimer(timerSeconds);
      setMusica(musica || '');

      fetch(getApiUrl(`/api/battles/${battleId}`))
        .then(res => res.json())
        .then(battleData => {
          setActiveBattle(battleData);
          checkIfFighting(battleData);
        });
    });

    // Watch for telao view changes (might toggle current battle)
    socket.on('telao_view_changed', ({ viewMode, activeBattleId }) => {
      if (viewMode === 'battle' && activeBattleId) {
        fetch(getApiUrl(`/api/battles/${activeBattleId}`))
          .then(res => res.json())
          .then(battleData => {
            setActiveBattle(battleData);
            checkIfFighting(battleData);
          });
      } else if (viewMode !== 'battle') {
        setActiveBattle(null);
        setIsFighting(false);
        setOpponent(null);
      }
    });

    // Watch for participant profile updates (sync status/roles)
    socket.on('participant_updated', () => {
      fetchChampionshipDetails();
      fetchPerformance();
    });

    // Sync timer tick
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      socket.off('smoke_state_updated');
      socket.off('smoke_active_dancer_changed');
      socket.off('round_started');
      socket.off('telao_view_changed');
      socket.off('round_notification');
      socket.off('participant_updated');
      clearInterval(interval);
    };
  }, [socket, championshipId, user, token]);

  // Auto-switch tab to arena if fighting becomes active
  useEffect(() => {
    if (isFighting) {
      setActiveTab('arena');
    }
  }, [isFighting]);

  // Auto-dismiss notification after 5 seconds
  useEffect(() => {
    if (!roundNotification) return;
    const timer = setTimeout(() => setRoundNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [roundNotification]);

  const checkIfFighting = (battle) => {
    if (!battle || !battle.competidores) return;
    const dancerIds = battle.competidores.map(c => c.usuario_id);
    const fighting = dancerIds.includes(user.id);
    setIsFighting(fighting);

    if (fighting) {
      const oppRelation = battle.competidores.find(c => c.usuario_id !== user.id);
      if (oppRelation && oppRelation.dançarino) {
        setOpponent(oppRelation.dançarino);
      } else {
        setOpponent({ nome: 'Bye / Sem Oponente' });
      }
    }
  };

  const openEditProfile = () => {
    const link = championship?.participantes?.find(p => p.usuario_id === user.id);
    if (link) {
      setNome(user.nome || '');
      setNomeArtistico(link.nome_artistico || '');
      setCrewGrupo(link.crew_grupo || '');
      setIdade(link.idade || '');
      setResumoArtistico(link.resumo_artistico || '');
      setAltura(link.altura || '');
      setPeso(link.peso || '');
      setNacionalidade(link.nacionalidade || '');
      setFotoUrl(user.foto_url || '');
    }
    setShowEditProfile(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    formData.append('type', 'avatars');

    try {
      const res = await fetch(getApiUrl('/api/upload?type=avatars'), {
        method: 'POST',
        headers: {
          'x-upload-type': 'avatars'
        },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setFotoUrl(data.imageUrl);
      } else {
        showAlert('ERRO', 'Erro ao fazer upload da imagem.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao fazer upload.');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const link = championship?.participantes?.find(p => p.usuario_id === user.id);
    if (!link) return;

    setUpdating(true);
    try {
      const res = await fetch(`http://localhost:5000/api/participants/${link.id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          nome_artistico: nomeArtistico,
          crew_grupo: crewGrupo,
          idade: idade ? parseInt(idade) : null,
          resumo_artistico: resumoArtistico,
          altura: altura ? parseFloat(altura) : null,
          peso: peso ? parseFloat(peso) : null,
          nacionalidade,
          foto_url: fotoUrl
        })
      });

      if (res.ok) {
        if (setUser) setUser(prev => prev ? { ...prev, foto_url: fotoUrl } : prev);
        showAlert('SUCESSO', 'Perfil atualizado com sucesso!');
        setShowEditProfile(false);
        fetchChampionshipDetails();
        fetchPerformance();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao atualizar perfil.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao salvar.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'var(--font-mono)' }}>
        CARREGANDO TELA DO DANÇARINO...
      </div>
    );
  }

  const renderDashboard = () => {
    const link = championship?.participantes?.find(p => p.usuario_id === user.id);
    if (!link) return null;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', animation: 'fadeIn 0.3s ease' }}>
        
        {/* Profile Card Header */}
        <div className="card" style={{ 
          background: 'linear-gradient(135deg, var(--bg-card), #141416)', 
          textAlign: 'center', 
          padding: '2rem 1.5rem',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle light effect in background */}
          <div style={{
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle, rgba(255,179,0,0.05) 0%, transparent 70%)',
            pointerEvents: 'none'
          }} />

          {link.is_bypass && (
            <span style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              backgroundColor: 'rgba(255, 179, 0, 0.15)',
              color: 'var(--color-primary)',
              border: '1px solid var(--color-primary)',
              borderRadius: '20px',
              padding: '2px 8px',
              fontSize: '0.65rem',
              fontWeight: 'bold',
              fontFamily: 'var(--font-mono)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <Zap size={10} /> BYPASS
            </span>
          )}

          {user.foto_url ? (
            <img
              src={getImgUrl(user.foto_url)}
              alt={user.nome}
              style={{ 
                width: '90px', 
                height: '90px', 
                borderRadius: '50%', 
                objectFit: 'cover', 
                margin: '0 auto 1rem', 
                border: `3px solid ${link.is_bypass ? 'var(--color-primary)' : 'var(--border-medium)'}`,
                boxShadow: link.is_bypass ? '0 0 16px rgba(255, 179, 0, 0.3)' : '0 4px 12px rgba(0,0,0,0.4)'
              }}
            />
          ) : (
            <div style={{ 
              width: '90px', 
              height: '90px', 
              borderRadius: '50%', 
              backgroundColor: 'var(--bg-secondary)', 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              margin: '0 auto 1rem',
              border: `3px solid ${link.is_bypass ? 'var(--color-primary)' : 'var(--border-medium)'}`
            }}>
              <User size={40} style={{ color: 'var(--text-secondary)' }} />
            </div>
          )}

          <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fff', marginBottom: '0.25rem' }}>
            {link.nome_artistico || 'Sem Vulgo'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            {user.nome}
          </p>
          {link.crew_grupo && (
            <span style={{ 
              fontSize: '0.75rem', 
              color: 'var(--text-primary)', 
              backgroundColor: 'var(--bg-secondary)',
              padding: '4px 10px',
              borderRadius: '12px',
              fontWeight: '500',
              border: '1px solid var(--border-light)',
              display: 'inline-block'
            }}>
              Crew: {link.crew_grupo}
            </span>
          )}

          {link.resumo_artistico && (
            <p style={{ 
              fontSize: '0.8rem', 
              color: 'var(--text-secondary)', 
              fontStyle: 'italic', 
              marginTop: '1.25rem', 
              lineHeight: '1.4',
              padding: '0 1rem',
              borderLeft: '2px solid var(--border-medium)'
            }}>
              "{link.resumo_artistico}"
            </p>
          )}
        </div>

        {/* Status Section */}
        <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
          <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Inscrição</span>
            <span style={{ 
              fontSize: '0.9rem', 
              fontWeight: '700', 
              color: link.status_cadastro === 'concluido' ? 'var(--color-success)' : 'var(--color-primary)'
            }}>
              {link.status_cadastro === 'concluido' ? '✓ Concluída' : '⚠️ Pendente'}
            </span>
          </div>

          <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Pagamento</span>
            <span style={{ 
              fontSize: '0.9rem', 
              fontWeight: '700', 
              color: link.status_pagamento === 'Pago' || link.status_pagamento === 'Adiantado' || link.status_pagamento === 'Isento' ? 'var(--color-success)' : 'var(--color-danger)'
            }}>
              {link.status_pagamento || 'Pendente'}
            </span>
          </div>
        </div>

        {/* Ficha Técnica Grid */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h4 style={{ 
            fontSize: '0.8rem', 
            fontFamily: 'var(--font-mono)', 
            color: 'var(--text-secondary)', 
            marginBottom: '1rem',
            borderBottom: '1px solid var(--border-light)',
            paddingBottom: '0.5rem'
          }}>
            FICHA TÉCNICA
          </h4>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block' }}>Idade</span>
              <strong style={{ fontSize: '0.95rem' }}>{link.idade ? `${link.idade} anos` : '-'}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block' }}>Nacionalidade</span>
              <strong style={{ fontSize: '0.95rem' }}>{link.nacionalidade || '-'}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block' }}>Altura</span>
              <strong style={{ fontSize: '0.95rem' }}>{link.altura ? `${link.altura.toFixed(2)} m` : '-'}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block' }}>Peso</span>
              <strong style={{ fontSize: '0.95rem' }}>{link.peso ? `${link.peso.toFixed(1)} kg` : '-'}</strong>
            </div>
          </div>
        </div>

        {/* Performance / Stats Section */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h4 style={{ 
            fontSize: '0.8rem', 
            fontFamily: 'var(--font-mono)', 
            color: 'var(--text-secondary)', 
            marginBottom: '1rem',
            borderBottom: '1px solid var(--border-light)',
            paddingBottom: '0.5rem'
          }}>
            PERFORMANCE (ELIMINATÓRIAS)
          </h4>

          {myPerformance ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', fontWeight: '600' }}>
                  <Trophy size={14} /> Posição Geral:
                </span>
                <strong style={{ fontSize: '1.2rem', fontFamily: 'var(--font-mono)' }}>#{generalRank}</strong>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', textAlign: 'center' }}>
                <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '6px' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block' }}>Corpo</span>
                  <strong style={{ fontSize: '1rem' }}>{myPerformance.mediaCorpo}</strong>
                </div>
                <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '6px' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block' }}>Mente</span>
                  <strong style={{ fontSize: '1rem' }}>{myPerformance.mediaMente}</strong>
                </div>
                <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '6px' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block' }}>Alma</span>
                  <strong style={{ fontSize: '1rem' }}>{myPerformance.mediaAlma}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Votos recebidos: {myPerformance.votosRecebidos}
                </span>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginRight: '0.5rem' }}>Média:</span>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>{myPerformance.mediaTotal}</strong>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem 0', color: 'var(--text-secondary)' }}>
              <HelpCircle size={32} style={{ margin: '0 auto 0.5rem', color: 'var(--text-muted)' }} />
              <p style={{ fontSize: '0.8rem' }}>
                {link.is_bypass 
                  ? "Você tem bypass para a fase de chaves. Não participará das eliminatórias!" 
                  : "Aguardando início das eliminatórias ou computação das suas notas."
                }
              </p>
            </div>
          )}
        </div>

        {/* Edit Button */}
        <button
          onClick={openEditProfile}
          className="btn btn-secondary"
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.5rem' }}
        >
          <User size={16} /> Editar Dados do Perfil
        </button>
      </div>
    );
  };

  return (
    <div style={{ padding: '1.5rem', maxWidth: '500px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Round Notification Banner */}
      {roundNotification && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          padding: '1rem 1.5rem',
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))',
          color: '#fff',
          textAlign: 'center',
          fontWeight: '700',
          fontSize: '0.9rem',
          fontFamily: 'var(--font-mono)',
          boxShadow: '0 4px 20px rgba(255, 149, 0, 0.5)',
          animation: 'slideDown 0.4s ease-out',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem'
        }}>
          <Zap size={18} style={{ animation: 'notifPulse 1s ease-in-out infinite' }} />
          ROUND {roundNotification.roundNumber} PRESTES A INICIAR — {roundNotification.dancer1Name} vs {roundNotification.dancer2Name}
        </div>
      )}
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
          Painel do Dançarino(a)
        </span>
        <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', marginTop: '0.25rem' }}>
          {user?.nome}
        </h2>
        {championship && (
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Evento: {championship.nome}
          </p>
        )}
      </div>

      {/* Navigation Tabs */}
      <div style={{
        display: 'flex',
        backgroundColor: 'var(--bg-secondary)',
        padding: '4px',
        borderRadius: '8px',
        marginBottom: '1.5rem',
        border: '1px solid var(--border-light)'
      }}>
        <button
          onClick={() => setActiveTab('arena')}
          style={{
            flex: 1,
            padding: '0.6rem',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: activeTab === 'arena' ? 'var(--bg-card)' : 'transparent',
            color: activeTab === 'arena' ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontWeight: '600',
            fontSize: '0.85rem',
            fontFamily: 'var(--font-mono)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
        >
          <Zap size={14} style={{ color: activeTab === 'arena' ? 'var(--color-primary)' : 'var(--text-secondary)' }} />
          Arena
        </button>
        <button
          onClick={() => setActiveTab('perfil')}
          style={{
            flex: 1,
            padding: '0.6rem',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: activeTab === 'perfil' ? 'var(--bg-card)' : 'transparent',
            color: activeTab === 'perfil' ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontWeight: '600',
            fontSize: '0.85rem',
            fontFamily: 'var(--font-mono)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
        >
          <User size={14} style={{ color: activeTab === 'perfil' ? 'var(--color-primary)' : 'var(--text-secondary)' }} />
          Meu Perfil
        </button>
      </div>

      {activeTab === 'arena' ? (
        (championship?.formato_disputa === '7_to_smoke' ||
         String(championship?.formato_disputa || '').toLowerCase().includes('smoke') ||
         String(championship?.nome || '').toLowerCase().includes('smoke') ||
         !!smokeState ||
         championship?.batalhas?.some(b => b.fase === '7_to_smoke' || (b.detalhes && b.detalhes.includes('king')))) ? (
          // ==================== 7 TO SMOKE VIEW ====================
          (() => {
            const kingId = smokeState?.king;
            const challengerId = smokeState?.challenger;
            const queue = smokeState?.queue || [];
            const scores = smokeState?.scores || {};
            const targetScore = smokeState?.targetScore || 7;
            const myId = user?.id;

            const myParticipant = championship?.participantes?.find(p => 
              String(p.usuario_id) === String(myId) || 
              String(p.id) === String(myId) ||
              (user?.nome_artistico && p.nome_artistico === user.nome_artistico)
            );
            const myDancerIds = [String(myId), String(myParticipant?.usuario_id), String(myParticipant?.id)].filter(Boolean);

            const isKing = myDancerIds.includes(String(kingId));
            const isChallenger = myDancerIds.includes(String(challengerId));
            const isNextInQueue = queue.length > 0 && myDancerIds.includes(String(queue[0]));
            const queueIndex = queue.findIndex(id => myDancerIds.includes(String(id)));
            const myScore = scores[myId] || scores[String(myId)] || (myParticipant ? (scores[myParticipant.usuario_id] || scores[myParticipant.id]) : 0) || 0;
            const isMyTurnToDance = myDancerIds.includes(String(activeDancerId)) || (activeDancerId && String(activeDancerId) === String(myId));

            const kingDetails = kingId ? getParticipantDetails(kingId) : null;
            const challengerDetails = challengerId ? getParticipantDetails(challengerId) : null;

            const mySide = isKing ? 'LADO A (REI 👑)' : isChallenger ? 'LADO B (DESAFIANTE ⚔️)' : null;
            const myColor = isKing ? (championship?.cor_lado_a || '#ffb300') : isChallenger ? (championship?.cor_lado_b || '#e91e63') : 'var(--color-primary)';

            // Array de todos os dançarinos do 7 to smoke para o ranking
            const allSmokeDancerIds = Array.from(new Set([
              ...(kingId ? [kingId] : []),
              ...(challengerId ? [challengerId] : []),
              ...queue
            ]));

            const rankedDancers = allSmokeDancerIds.map(dId => {
              const details = getParticipantDetails(dId);
              const pts = scores[dId] || scores[String(dId)] || 0;
              return { ...details, pts };
            }).sort((a, b) => b.pts - a.pts);

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', animation: 'fadeIn 0.3s ease' }}>
                <style>{`
                  @keyframes pulseActiveTurn {
                    0% { box-shadow: 0 0 15px ${myColor}, inset 0 0 15px ${myColor}44; transform: scale(1); }
                    50% { box-shadow: 0 0 35px ${myColor}, 0 0 50px ${myColor}aa, inset 0 0 25px ${myColor}88; transform: scale(1.02); }
                    100% { box-shadow: 0 0 15px ${myColor}, inset 0 0 15px ${myColor}44; transform: scale(1); }
                  }
                  .active-dance-glow {
                    animation: pulseActiveTurn 1.3s infinite ease-in-out !important;
                  }
                `}</style>

                {/* 1. BANNER DE AÇÃO PRINCIPAL: QUANDO A COR ACENDE / VEZ DE DANÇAR */}
                {isMyTurnToDance ? (
                  <div className="active-dance-glow" style={{
                    backgroundColor: myColor,
                    color: isKing ? '#000' : '#fff',
                    padding: '1.5rem 1rem',
                    borderRadius: '16px',
                    textAlign: 'center',
                    border: '3px solid #ffffff',
                    transition: 'all 0.3s ease'
                  }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.12em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <Zap size={18} fill="#fff" /> SUA COR ACENDEU — ENTRE EM AÇÃO NA PISTA! <Zap size={18} fill="#fff" />
                    </span>
                    <h1 style={{ fontSize: '2.2rem', fontWeight: '900', margin: '0.35rem 0', fontFamily: 'var(--font-mono)' }}>
                      🔥 É SUA VEZ DE DANÇAR! 🔥
                    </h1>
                    <div style={{ fontSize: '0.95rem', fontWeight: '800', backgroundColor: 'rgba(0,0,0,0.4)', color: '#fff', padding: '4px 16px', borderRadius: '20px', display: 'inline-block' }}>
                      Representando: {mySide}
                    </div>
                  </div>
                ) : isKing ? (
                  <div style={{
                    backgroundColor: championship?.cor_lado_a || '#ffb300',
                    color: '#000',
                    padding: '1.25rem 1rem',
                    borderRadius: '14px',
                    textAlign: 'center',
                    boxShadow: `0 0 20px ${(championship?.cor_lado_a || '#ffb300')}66`,
                    border: '2px solid rgba(255,255,255,0.7)'
                  }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      👑 VOCÊ É O REI DA PISTA (LADO A)
                    </span>
                    <h2 style={{ fontSize: '1.6rem', fontWeight: '900', margin: '0.25rem 0', fontFamily: 'var(--font-mono)' }}>
                      DEFENDENDO O TRONO!
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: '600', opacity: 0.9 }}>
                      {challengerDetails ? `Enfrentando o Desafiante: ${challengerDetails.nomeArtistico}` : 'Aguardando o próximo desafiante entrar...'}
                    </p>
                  </div>
                ) : isChallenger ? (
                  <div style={{
                    backgroundColor: championship?.cor_lado_b || '#3b82f6',
                    color: '#fff',
                    padding: '1.25rem 1rem',
                    borderRadius: '14px',
                    textAlign: 'center',
                    boxShadow: `0 0 20px ${(championship?.cor_lado_b || '#3b82f6')}66`,
                    border: '2px solid rgba(255,255,255,0.7)'
                  }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      ⚔️ VOCÊ É O DESAFIANTE ATIVO (LADO B)
                    </span>
                    <h2 style={{ fontSize: '1.6rem', fontWeight: '900', margin: '0.25rem 0', fontFamily: 'var(--font-mono)' }}>
                      HORA DO DESAFIO!
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: '600', opacity: 0.9 }}>
                      {kingDetails ? `Desafiando o Rei: ${kingDetails.nomeArtistico}` : 'Aguardando o Rei da pista...'}
                    </p>
                  </div>
                ) : isNextInQueue ? (
                  <div style={{
                    backgroundColor: 'rgba(255, 179, 0, 0.15)',
                    border: '2px solid var(--color-primary)',
                    color: 'var(--color-primary)',
                    padding: '1.25rem 1rem',
                    borderRadius: '14px',
                    textAlign: 'center',
                    boxShadow: '0 0 20px rgba(255, 179, 0, 0.25)'
                  }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <Zap size={16} /> VOCÊ É O PRÓXIMO NA FILA (#1)! <Zap size={16} />
                    </span>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '900', margin: '0.25rem 0', color: '#fff', fontFamily: 'var(--font-mono)' }}>
                      ⚡ PREPARE-SE PARA ENTRAR! ⚡
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Você entrará na pista no próximo confronto para desafiar quem vencer a batalha atual.
                    </p>
                  </div>
                ) : queueIndex >= 1 ? (
                  <div style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-medium)',
                    padding: '1rem',
                    borderRadius: '12px',
                    textAlign: 'center'
                  }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                      FILA DE ESPERA DO 7 TO SMOKE
                    </span>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-primary)', margin: '0.25rem 0', fontFamily: 'var(--font-mono)' }}>
                      ⏳ SUA POSIÇÃO NA FILA: #{queueIndex + 1}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Faltam <strong>{queueIndex}</strong> dançarino(s) à sua frente. Fique pronto!
                    </p>
                  </div>
                ) : (
                  <div style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-light)',
                    padding: '1rem',
                    borderRadius: '12px',
                    textAlign: 'center'
                  }}>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Aguardando início dos confrontos do 7 to Smoke.
                    </p>
                  </div>
                )}

                {/* 2. CARD DO PLACAR PESSOAL DO DANÇARINO */}
                <div className="card" style={{
                  background: 'linear-gradient(135deg, #181820, #121216)',
                  border: isMyTurnToDance ? `2px solid ${myColor}` : '1px solid var(--border-medium)',
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div style={{ position: 'relative' }}>
                      {user?.foto_url ? (
                        <img
                          src={getImgUrl(user.foto_url)}
                          alt={user.nome}
                          style={{
                            width: '55px',
                            height: '55px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: `3px solid ${(isKing || isChallenger) ? myColor : 'var(--border-medium)'}`,
                            boxShadow: isMyTurnToDance ? `0 0 15px ${myColor}` : 'none'
                          }}
                        />
                      ) : (
                        <div style={{
                          width: '55px',
                          height: '55px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--bg-primary)',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          border: `3px solid ${(isKing || isChallenger) ? myColor : 'var(--border-medium)'}`
                        }}>
                          <User size={24} style={{ color: 'var(--text-secondary)' }} />
                        </div>
                      )}
                      {(isKing || isChallenger) && (
                        <span style={{
                          position: 'absolute',
                          bottom: '-4px',
                          right: '-4px',
                          fontSize: '0.65rem',
                          backgroundColor: myColor,
                          color: isKing ? '#000' : '#fff',
                          fontWeight: '900',
                          padding: '1px 5px',
                          borderRadius: '8px'
                        }}>
                          {isKing ? 'REI' : 'DES'}
                        </span>
                      )}
                    </div>

                    <div>
                      <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: '700' }}>
                        SEU DESEMPENHO NO 7 TO SMOKE
                      </span>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: '800', margin: '0.1rem 0', color: '#fff' }}>
                        {user?.nome_artistico || user?.nome || 'Dançarino'}
                      </h3>
                      <span style={{ fontSize: '0.75rem', color: isKing ? (championship?.cor_lado_a || '#ffb300') : isChallenger ? (championship?.cor_lado_b || '#3b82f6') : 'var(--text-muted)' }}>
                        {isKing ? '👑 Rei da Pista' : isChallenger ? '⚔️ Desafiante Ativo' : isNextInQueue ? '⚡ Próximo na Fila' : queueIndex >= 0 ? `⏳ #${queueIndex + 1} na Fila` : 'Participante'}
                      </span>
                    </div>
                  </div>

                  {/* Pontos em Destaque */}
                  <div style={{ textAlign: 'right', minWidth: '110px' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700' }}>
                      PONTUAÇÃO
                    </span>
                    <div style={{ fontSize: '1.8rem', fontWeight: '900', fontFamily: 'var(--font-mono)', color: myScore > 0 ? 'var(--color-primary)' : '#fff' }}>
                      {myScore} <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600' }}>/ {targetScore} pts</span>
                    </div>
                  </div>
                </div>

                {/* 3. CONFRONTO ATUAL NA ARENA */}
                {(kingId || challengerId) && (
                  <div className="card" style={{ padding: '1rem', border: '1px solid var(--border-medium)', backgroundColor: '#141418' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.4rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                        ⚔️ BATALHA ATUAL NA ARENA
                      </span>
                      {smokeGlobalTimer !== null && (
                        <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: smokeGlobalTimer <= 60 ? 'var(--color-danger)' : 'var(--text-primary)', fontWeight: 'bold' }}>
                          ⏱️ {Math.floor(smokeGlobalTimer / 60)}:{(smokeGlobalTimer % 60).toString().padStart(2, '0')}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                      {/* Lado A: Rei */}
                      <div style={{ textAlign: 'center', width: '45%' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: championship?.cor_lado_a || '#ffb300', textTransform: 'uppercase' }}>
                          👑 REI (LADO A)
                        </span>
                        <div style={{ margin: '0.4rem 0', position: 'relative', display: 'inline-block' }}>
                          {kingDetails?.fotoUrl ? (
                            <img src={kingDetails.fotoUrl} alt={kingDetails.nomeArtistico} style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: `3px solid ${String(activeDancerId) === String(kingId) ? (championship?.cor_lado_a || '#ffb300') : 'var(--border-medium)'}` }} />
                          ) : (
                            <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `3px solid ${String(activeDancerId) === String(kingId) ? (championship?.cor_lado_a || '#ffb300') : 'var(--border-medium)'}` }}>
                              <User size={20} />
                            </div>
                          )}
                          {String(activeDancerId) === String(kingId) && (
                            <span style={{ position: 'absolute', top: '-4px', right: '-8px', backgroundColor: championship?.cor_lado_a || '#ffb300', color: '#000', fontSize: '0.55rem', fontWeight: '900', padding: '1px 4px', borderRadius: '8px' }}>
                              DANÇANDO
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: String(kingId) === String(myId) ? 'var(--color-primary)' : '#fff' }}>
                          {kingDetails?.nomeArtistico || 'Ninguém'}
                          {String(kingId) === String(myId) && ' (Você)'}
                        </div>
                        <div style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--color-primary)' }}>
                          {scores[kingId] || 0} pts
                        </div>
                      </div>

                      <div style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>VS</div>

                      {/* Lado B: Desafiante */}
                      <div style={{ textAlign: 'center', width: '45%' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: championship?.cor_lado_b || '#3b82f6', textTransform: 'uppercase' }}>
                          ⚔️ DESAFIANTE (LADO B)
                        </span>
                        <div style={{ margin: '0.4rem 0', position: 'relative', display: 'inline-block' }}>
                          {challengerDetails?.fotoUrl ? (
                            <img src={challengerDetails.fotoUrl} alt={challengerDetails.nomeArtistico} style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: `3px solid ${String(activeDancerId) === String(challengerId) ? (championship?.cor_lado_b || '#3b82f6') : 'var(--border-medium)'}` }} />
                          ) : (
                            <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `3px solid ${String(activeDancerId) === String(challengerId) ? (championship?.cor_lado_b || '#3b82f6') : 'var(--border-medium)'}` }}>
                              <User size={20} />
                            </div>
                          )}
                          {String(activeDancerId) === String(challengerId) && (
                            <span style={{ position: 'absolute', top: '-4px', right: '-8px', backgroundColor: championship?.cor_lado_b || '#3b82f6', color: '#fff', fontSize: '0.55rem', fontWeight: '900', padding: '1px 4px', borderRadius: '8px' }}>
                              DANÇANDO
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: String(challengerId) === String(myId) ? 'var(--color-primary)' : '#fff' }}>
                          {challengerDetails?.nomeArtistico || 'Ninguém'}
                          {String(challengerId) === String(myId) && ' (Você)'}
                        </div>
                        <div style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--color-primary)' }}>
                          {scores[challengerId] || 0} pts
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. FILA DE ESPERA (QUEUE) */}
                <div className="card" style={{ padding: '1.25rem', border: '1px solid var(--border-medium)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: '800', fontFamily: 'var(--font-mono)', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={16} color="var(--color-primary)" /> FILA DE ESPERA DOS DANÇARINOS
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Total na Fila: <strong>{queue.length}</strong>
                    </span>
                  </div>

                  {queue.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>
                      Nenhum dançarino na fila no momento.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {queue.map((dId, idx) => {
                        const d = getParticipantDetails(dId);
                        const isMe = String(dId) === String(myId);
                        const isNext = idx === 0;

                        return (
                          <div
                            key={dId}
                            style={{
                              padding: '0.65rem 0.85rem',
                              borderRadius: '8px',
                              backgroundColor: isMe ? 'rgba(255, 179, 0, 0.12)' : isNext ? 'rgba(255, 255, 255, 0.05)' : 'var(--bg-secondary)',
                              border: `1px solid ${isMe ? 'var(--color-primary)' : isNext ? 'rgba(255, 179, 0, 0.4)' : 'var(--border-light)'}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '0.75rem'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <span style={{
                                width: '26px',
                                height: '26px',
                                borderRadius: '50%',
                                backgroundColor: isNext ? 'var(--color-primary)' : 'var(--border-medium)',
                                color: isNext ? '#000' : '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.75rem',
                                fontWeight: '900',
                                fontFamily: 'var(--font-mono)'
                              }}>
                                #{idx + 1}
                              </span>

                              {d.fotoUrl ? (
                                <img src={d.fotoUrl} alt={d.nomeArtistico} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                              ) : (
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#222', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                  <User size={14} />
                                </div>
                              )}

                              <div>
                                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: isMe ? 'var(--color-primary)' : '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  {d.nomeArtistico}
                                  {isMe && (
                                    <span style={{ fontSize: '0.65rem', backgroundColor: 'var(--color-primary)', color: '#000', padding: '1px 5px', borderRadius: '4px', fontWeight: '900' }}>
                                      VOCÊ
                                    </span>
                                  )}
                                  {isNext && !isMe && (
                                    <span style={{ fontSize: '0.65rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>
                                      ⚡ Próximo
                                    </span>
                                  )}
                                </span>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{d.crew}</span>
                              </div>
                            </div>

                            <span style={{ fontSize: '0.75rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--color-primary)' }}>
                              {scores[dId] || 0} pts
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 5. TABELA DE CLASSIFICAÇÃO / RANKING DE PONTOS DO 7 TO SMOKE */}
                <div className="card" style={{ padding: '1.25rem', border: '1px solid var(--border-medium)' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '800', fontFamily: 'var(--font-mono)', margin: '0 0 0.85rem 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Trophy size={16} color="var(--color-primary)" /> PLACAR GERAL DE PONTUAÇÃO (7 TO SMOKE)
                  </h4>

                  {rankedDancers.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>
                      Nenhum participante pontuou ainda.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {rankedDancers.map((d, index) => {
                        const isMe = String(d.id) === String(myId);
                        const isTop1 = index === 0 && d.pts > 0;
                        const isKingHere = String(d.id) === String(kingId);

                        return (
                          <div
                            key={d.id}
                            style={{
                              padding: '0.6rem 0.85rem',
                              borderRadius: '8px',
                              backgroundColor: isMe ? 'rgba(255, 179, 0, 0.12)' : 'var(--bg-secondary)',
                              border: `1px solid ${isMe ? 'var(--color-primary)' : 'var(--border-light)'}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <span style={{
                                width: '22px',
                                fontSize: '0.85rem',
                                fontWeight: '800',
                                color: index === 0 ? 'var(--color-warning)' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : 'var(--text-muted)',
                                textAlign: 'center'
                              }}>
                                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}º`}
                              </span>

                              {d.fotoUrl ? (
                                <img src={d.fotoUrl} alt={d.nomeArtistico} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                              ) : (
                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#222', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                  <User size={12} />
                                </div>
                              )}

                              <div>
                                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: isMe ? 'var(--color-primary)' : '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  {d.nomeArtistico}
                                  {isKingHere && <span style={{ fontSize: '0.65rem', color: 'var(--color-warning)' }}>👑 Rei</span>}
                                  {isMe && <span style={{ fontSize: '0.65rem', backgroundColor: 'var(--color-primary)', color: '#000', padding: '0 4px', borderRadius: '3px', fontWeight: 'bold' }}>VOCÊ</span>}
                                </span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '0.95rem', fontWeight: '900', fontFamily: 'var(--font-mono)', color: d.pts > 0 ? 'var(--color-primary)' : 'var(--text-secondary)' }}>
                                {d.pts} <span style={{ fontSize: '0.7rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>pts</span>
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()
        ) : isFighting && activeBattle ? (
          // ==================== CONVENTIONAL ACTIVE BATTLE VIEW ====================
          (() => {
            const isSideA = activeBattle?.competidores?.[0]?.usuario_id === user.id;
            const colorSide = isSideA ? (championship?.cor_lado_a || '#ffb300') : (championship?.cor_lado_b || '#3b82f6');
            const sideLabel = isSideA ? 'LADO A' : 'LADO B';
            const N = championship?.tamanho_chaveamento || 8;
            const bracketSlot = activeBattle?.bracket_slot;

            const getFaseName = (s) => {
              if (!s) return 'Fase de Chaves';
              if (s === N - 1) return 'Grande Final 🏆';
              if (N <= 4) return 'Semi-Final';
              if (N <= 8) return s <= 4 ? 'Quartas de Final' : 'Semi-Final';
              if (N <= 16) return s <= 8 ? 'Oitavas de Final' : s <= 12 ? 'Quartas de Final' : 'Semi-Final';
              if (N <= 32) return s <= 16 ? 'Fase de 32' : s <= 24 ? 'Oitavas de Final' : s <= 28 ? 'Quartas de Final' : 'Semi-Final';
              return `Slot #${s}`;
            };

            const faseName = getFaseName(bracketSlot);

            return (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between', animation: 'fadeIn 0.3s ease' }}>
                
                {/* Voting Color & Bracket Position Badge */}
                <div style={{
                  backgroundColor: colorSide,
                  color: '#000',
                  padding: '1.25rem 1rem',
                  borderRadius: '12px',
                  marginBottom: '1rem',
                  textAlign: 'center',
                  boxShadow: `0 0 24px ${colorSide}88`,
                  border: '2px solid rgba(255,255,255,0.6)'
                }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: '900', letterSpacing: '0.1em', opacity: 0.85 }}>
                    SUA COR NA VOTAÇÃO DOS JURADOS
                  </span>
                  <h2 style={{ fontSize: '2rem', fontWeight: '900', margin: '0.25rem 0', fontFamily: 'var(--font-mono)' }}>
                    {sideLabel}
                  </h2>
                  <div style={{
                    display: 'inline-block',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    color: '#ffffff',
                    padding: '0.4rem 1rem',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: '800',
                    marginTop: '0.35rem'
                  }}>
                    📍 Posição: Batalha #{bracketSlot || 1} — {faseName}
                  </div>
                </div>

                <div className="card" style={{ border: `2px solid ${colorSide}`, padding: '1.25rem', textAlign: 'center', backgroundColor: '#141416' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: colorSide, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    ⚡ SUA BATALHA ESTÁ ATIVA AGORA! ⚡
                  </span>
                  <h1 style={{ fontSize: '2.2rem', fontWeight: '900', margin: '0.75rem 0' }}>
                    PISQUE NA PISTA!
                  </h1>
                  
                  {opponent && (
                    <div style={{ margin: '1.25rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>SEU OPONENTE:</span>
                      {opponent.foto_url ? (
                        <img
                          src={getImgUrl(opponent.foto_url)}
                          alt={opponent.nome}
                          style={{ width: '75px', height: '75px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-medium)' }}
                        />
                      ) : (
                        <div style={{ width: '75px', height: '75px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          <User size={34} style={{ color: 'var(--text-secondary)' }} />
                        </div>
                      )}
                      <strong style={{ fontSize: '1.2rem' }}>{opponent.nome}</strong>
                    </div>
                  )}
                </div>

                {/* Active Battle Info */}
                <div className="card" style={{ margin: '1rem 0', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>ROUND {roundNumber}</span>
                  <div style={{ fontSize: '3.5rem', fontWeight: '900', fontFamily: 'var(--font-mono)', margin: '0.25rem 0', color: timer <= 10 ? 'var(--color-danger)' : 'var(--text-primary)' }}>
                    {timer}s
                  </div>
                  {musica && (
                    <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <Music size={14} /> Música: {musica}
                    </p>
                  )}
                </div>

                <div style={{ padding: '0.75rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  Aguarde o encerramento do round pelo DJ e MC. Suas notas serão computadas automaticamente.
                </div>
              </div>
            );
          })()
        ) : (
          // ==================== CONVENTIONAL WAITING VIEW ====================
          (() => {
            const N = championship?.tamanho_chaveamento || 8;
            const getFaseName = (s) => {
              if (!s) return 'Fase de Chaves';
              if (s === N - 1) return 'Grande Final 🏆';
              if (N <= 4) return 'Semi-Final';
              if (N <= 8) return s <= 4 ? 'Quartas de Final' : 'Semi-Final';
              if (N <= 16) return s <= 8 ? 'Oitavas de Final' : s <= 12 ? 'Quartas de Final' : 'Semi-Final';
              if (N <= 32) return s <= 16 ? 'Fase de 32' : s <= 24 ? 'Oitavas de Final' : s <= 28 ? 'Quartas de Final' : 'Semi-Final';
              return `Slot #${s}`;
            };

            const myBracketBattle = championship?.batalhas?.find(b => 
              b.fase === 'chaves' && b.competidores?.some(c => c.usuario_id === user.id)
            );

            const isSideA = myBracketBattle?.competidores?.[0]?.usuario_id === user.id;
            const myColor = myBracketBattle ? (isSideA ? (championship?.cor_lado_a || '#ffb300') : (championship?.cor_lado_b || '#3b82f6')) : null;

            return (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center', gap: '1.25rem' }}>
                <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
                  {user.foto_url ? (
                    <img
                      src={getImgUrl(user.foto_url)}
                      alt={user.nome}
                      style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 1.25rem', border: '3px solid var(--border-medium)' }}
                    />
                  ) : (
                    <div style={{ width: '90px', height: '90px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 1.25rem' }}>
                      <User size={44} style={{ color: 'var(--text-secondary)' }} />
                    </div>
                  )}
                  
                  <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                    TELA DE ESPERA
                  </h3>

                  {myBracketBattle ? (
                    <div style={{
                      backgroundColor: 'rgba(255, 179, 0, 0.1)',
                      border: `2px solid ${myColor}`,
                      borderRadius: '12px',
                      padding: '1.25rem 1rem',
                      marginTop: '1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-primary)', fontWeight: '800', letterSpacing: '0.08em' }}>
                        📍 SUA ALOCAÇÃO NO CHAVEAMENTO
                      </span>
                      <h4 style={{ fontSize: '1.3rem', fontWeight: '900', color: '#fff', margin: 0, fontFamily: 'var(--font-mono)' }}>
                        Batalha #{myBracketBattle.bracket_slot} ({getFaseName(myBracketBattle.bracket_slot)})
                      </h4>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        backgroundColor: myColor,
                        color: '#000',
                        padding: '0.35rem 0.9rem',
                        borderRadius: '20px',
                        fontWeight: '800',
                        fontSize: '0.85rem'
                      }}>
                        Representando: {isSideA ? 'LADO A' : 'LADO B'}
                      </div>
                    </div>
                  ) : (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '1rem' }}>
                      Você está na lista de participantes. Aguarde a produção alocar você em uma eliminatória ou na fase de chaveamento principal.
                    </p>
                  )}

                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-light)', marginTop: '1rem' }}>
                    Consulte o status da sua inscrição e seu perfil na aba <strong>Meu Perfil</strong>.
                  </div>
                </div>

                {activeBattle && (
                  <div className="card" style={{ border: '1px solid var(--border-medium)', padding: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-primary)', fontWeight: '700' }}>
                      Batalha Atual no Telão:
                    </span>
                    <p style={{ fontWeight: '600', fontSize: '0.95rem', marginTop: '0.25rem' }}>
                      {activeBattle.competidores?.[0]?.dançarino?.nome || 'Dançarino 1'} vs {activeBattle.competidores?.[1]?.dançarino?.nome || 'Dançarino 2'}
                    </p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      Round {roundNumber} - Restando: {timer}s
                    </p>
                  </div>
                )}
              </div>
            );
          })()
        )
      ) : (
        renderDashboard()
      )}

      {showEditProfile && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(5, 5, 5, 0.9)',
          zIndex: 2000,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '1.5rem',
          overflowY: 'auto'
        }}>
          <div className="card" style={{ maxWidth: '450px', width: '100%', maxHeight: '90vh', overflowY: 'auto', border: '1px solid var(--border-medium)' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--color-primary)' }}>EDITAR PERFIL</h3>
            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
              <div className="form-group">
                <label className="form-label">Nome Completo</label>
                <input type="text" className="form-input" value={nome} onChange={(e) => setNome(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Nome Artístico / Vulgo</label>
                <input type="text" className="form-input" value={nomeArtistico} onChange={(e) => setNomeArtistico(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Crew / Grupo</label>
                <input type="text" className="form-input" value={crewGrupo} onChange={(e) => setCrewGrupo(e.target.value)} />
              </div>
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Idade</label>
                  <input type="number" className="form-input" value={idade} onChange={(e) => setIdade(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Nacionalidade</label>
                  <input type="text" className="form-input" value={nacionalidade} onChange={(e) => setNacionalidade(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Altura (m)</label>
                  <input type="number" step="0.01" className="form-input" value={altura} onChange={(e) => setAltura(e.target.value)} placeholder="Ex: 1.75" />
                </div>
                <div className="form-group">
                  <label className="form-label">Peso (kg)</label>
                  <input type="number" step="0.1" className="form-input" value={peso} onChange={(e) => setPeso(e.target.value)} placeholder="Ex: 70" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Foto / Avatar de Perfil</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input type="file" accept="image/*" onChange={handleFileUpload} style={{ fontSize: '0.8rem', width: '150px' }} />
                  <input type="text" className="form-input" style={{ flex: 1 }} value={fotoUrl} onChange={(e) => setFotoUrl(e.target.value)} placeholder="Ou URL da foto" />
                </div>
                {fotoUrl && (
                  <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img src={getImgUrl(fotoUrl)} alt="Preview" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-success)' }}>Imagem carregada!</span>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Mini Bio / Resumo Artístico</label>
                <textarea className="form-input" value={resumoArtistico} onChange={(e) => setResumoArtistico(e.target.value)} rows={3} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditProfile(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={updating}>
                  {updating ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Notification animation styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideDown {
          from { transform: translateY(-100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes notifPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
      `}} />
    </div>
  );
}
