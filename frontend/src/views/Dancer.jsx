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

  const fetchChampionshipDetails = async () => {
    try {
      const res = await fetch(getApiUrl(`/api/championships/${championshipId}`));
      if (res.ok) {
        const data = await res.json();
        setChampionship(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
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
        isFighting && activeBattle ? (
          // Active battle view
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
          // Waiting view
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
