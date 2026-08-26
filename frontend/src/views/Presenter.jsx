import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Play, Pause, List, Eye, Music, SkipForward, ArrowLeft, Trophy, ShieldAlert, Users, Award, Clock, ChevronRight, User, Activity, RefreshCw, Check, Video, VideoOff, AlertTriangle, Menu, X, Square, Star } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import { useModal } from '../context/ModalContext';
import SponsorHeaderSlider from '../components/SponsorHeaderSlider';
import { getApiBaseUrl } from '../utils/apiConfig';
import { getImgUrl } from '../utils/imageUrl';

export default function Presenter({ championshipId, navigateTo }) {
  const { token, user } = useAuth();
  const socket = useSocket();
  const { showAlert, showConfirm } = useModal();

  // Modals state
  const [isGenerateEliminatoryModalOpen, setIsGenerateEliminatoryModalOpen] = useState(false);
  const [isGenerateBracketModalOpen, setIsGenerateBracketModalOpen] = useState(false);
  const [isResetBracketModalOpen, setIsResetBracketModalOpen] = useState(false);

  // Championship & Battles state
  const [camp, setCamp] = useState(null);
  const [battles, setBattles] = useState([]);
  const [activeBattleId, setActiveBattleId] = useState('');
  const [selectedBattle, setSelectedBattle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [smokeState, setSmokeState] = useState(null);

  // Active Tab for Battles Sidebar ('eliminatoria' or 'chaves')
  const [activeTab, setActiveTab] = useState('eliminatoria');


  // Control Form state
  const [roundNumber, setRoundNumber] = useState(1);
  const [totalRounds, setTotalRounds] = useState(2);
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [indefiniteTimer, setIndefiniteTimer] = useState(false);
  const [musica, setMusica] = useState('');
  const [paused, setPaused] = useState(false);
  const [viewMode, setViewMode] = useState('brackets');
  const [bgStreamEnabled, setBgStreamEnabled] = useState(false);

  // Avatar customization for Telao
  const [avatarSize, setAvatarSize] = useState(120);
  const [avatarShape, setAvatarShape] = useState('round');
  const [avatarBorder, setAvatarBorder] = useState(true);

  // Real-time votes list for the selected battle
  const [liveVotes, setLiveVotes] = useState([]);

  // 7 to Smoke configs
  const [smokeHasTimeLimit, setSmokeHasTimeLimit] = useState(true);
  const [smokeTimeLimitMinutes, setSmokeTimeLimitMinutes] = useState(30);
  const [smokeTargetScore, setSmokeTargetScore] = useState(7);
  const [activeDancerId, setActiveDancerId] = useState(null);

  // Entry tracking state for manual control
  const [entryIndex, setEntryIndex] = useState(0);
  const [totalEntries, setTotalEntries] = useState(2);
  const [dancerSlot, setDancerSlot] = useState(0);
  const [isRoundActive, setIsRoundActive] = useState(false);

  // Judge confirmation tracking for voting gate
  const [confirmedJudgeIds, setConfirmedJudgeIds] = useState([]);
  const [totalJudges, setTotalJudges] = useState(0);

  const fetchBattles = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCamp(data);
        setBattles(data.batalhas || []);
        
        // If we have battles and no active battle selected, default to the first one
        if (data.batalhas && data.batalhas.length > 0 && !activeBattleId) {
          // Find first matching the current tab if possible
          const matching = data.batalhas.find(b => b.fase === activeTab);
          if (matching) {
            setActiveBattleId(matching.id);
          } else {
            setActiveBattleId(data.batalhas[0].id);
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBattles();
  }, [championshipId, token]);

  // Fetch battle details when selected battle ID changes
  useEffect(() => {
    if (activeBattleId) {
      fetch(`${getApiBaseUrl()}/api/battles/${activeBattleId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) {
            setSelectedBattle(data);
            setRoundNumber(data.round_atual || 1);
            setMusica(data.musica_atual || '');
            setLiveVotes(data.votos || []);
            if (data.detalhes) {
              try { 
                const p = JSON.parse(data.detalhes);
                setSmokeState(p);
                if (p.hasTimeLimit !== undefined) setSmokeHasTimeLimit(p.hasTimeLimit);
                if (p.timeLimitMinutes) setSmokeTimeLimitMinutes(p.timeLimitMinutes);
                if (p.targetScore) setSmokeTargetScore(p.targetScore);
              } catch(e) {}
            } else {
              setSmokeState(null);
            }
          }
        })
        .catch(err => console.error(err));
    } else {
      setSelectedBattle(null);
      setLiveVotes([]);
      setSmokeState(null);
    }
  }, [activeBattleId]);

  // Online participants tracking
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  // Handle WebSocket Room and events
  useEffect(() => {
    if (!socket || !championshipId) return;

    socket.emit('join_championship', {
      championshipId,
      userId: user?.id,
      role: user?.role
    });

    socket.on('online_participants_updated', (data) => {
      if (data && String(data.championshipId) === String(championshipId)) {
        setOnlineUserIds((data.onlineUserIds || []).map(String));
      }
    });

    socket.on('pause_toggled', ({ paused }) => {
      setPaused(paused);
    });

    socket.on('smoke_active_dancer_changed', ({ battleId, dancerId }) => {
      setActiveDancerId(dancerId);
    });

    socket.on('battle_status_updated', ({ battleId, status }) => {
      setBattles((prev) => 
        prev.map(b => b.id === battleId ? { ...b, status } : b)
      );
      if (activeBattleId && parseInt(battleId) === parseInt(activeBattleId)) {
        setSelectedBattle(prev => prev ? { ...prev, status } : null);
      }
    });

    socket.on('vote_received', (voteData) => {
      if (activeBattleId && parseInt(voteData.battleId) === parseInt(activeBattleId)) {
        setLiveVotes((prevVotes) => {
          const existingIdx = prevVotes.findIndex(
            v => v.jurado_id === voteData.juradoId && 
                 v.dancarino_id === voteData.dancarinoId && 
                 v.round_numero === voteData.roundNumber
          );
          
          const formattedVote = {
            id: voteData.id || Date.now(),
            batalha_id: voteData.battleId,
            round_numero: voteData.roundNumber,
            jurado_id: voteData.juradoId,
            dancarino_id: voteData.dancarinoId,
            nota_corpo: voteData.notaCorpo,
            nota_mente: voteData.notaMente,
            nota_alma: voteData.nota_alma || voteData.notaAlma,
            nota_total: voteData.notaTotal,
            jurado: { nome: voteData.juradoNome }
          };

          if (existingIdx > -1) {
            const updated = [...prevVotes];
            updated[existingIdx] = formattedVote;
            return updated;
          } else {
            return [...prevVotes, formattedVote];
          }
        });
      }
    });

    socket.on('round_started', ({ battleId, roundNumber, totalRounds, totalEntries, entryIndex, dancerSlot, timerSeconds, musica }) => {
      if (activeBattleId && parseInt(battleId) === parseInt(activeBattleId)) {
        setEntryIndex(entryIndex ?? 0);
        setTotalEntries(totalEntries ?? 2);
        setDancerSlot(dancerSlot ?? 0);
        setRoundNumber(roundNumber ?? 1);
        setIsRoundActive(true);
      }
    });

    socket.on('entry_advanced', ({ battleId, roundNumber, totalRounds, entryIndex, totalEntries, dancerSlot, timerSeconds, musica }) => {
      if (activeBattleId && parseInt(battleId) === parseInt(activeBattleId)) {
        setEntryIndex(entryIndex);
        setTotalEntries(totalEntries);
        setDancerSlot(dancerSlot);
        setRoundNumber(roundNumber);
      }
    });

    socket.on('participant_updated', () => {
      fetchBattles();
    });

    // Judge confirmation tracking
    socket.on('judge_confirmation_status', ({ battleId, entryIndex: ei, confirmedJudgeIds: ids, totalJudges: total }) => {
      if (activeBattleId && parseInt(battleId) === parseInt(activeBattleId)) {
        setConfirmedJudgeIds(ids || []);
        if (total > 0) setTotalJudges(total);
      }
    });

    // Advance blocked by pending votes
    socket.on('advance_blocked', ({ message, confirmedCount, totalJudges: total, pendingCount }) => {
      showAlert('VOTAÇÃO PENDENTE', message || `Faltam ${pendingCount} jurado(s) confirmar.`);
    });

    socket.on('smoke_state_updated', ({ battleId, detalhes }) => {
      if (activeBattleId && parseInt(battleId) === parseInt(activeBattleId)) {
        setSmokeState(detalhes);
      }
    });

    return () => {
      socket.off('pause_toggled');
      socket.off('battle_status_updated');
      socket.off('vote_received');
      socket.off('round_started');
      socket.off('entry_advanced');
      socket.off('participant_updated');
      socket.off('bg_stream_toggled');
      socket.off('judge_confirmation_status');
      socket.off('advance_blocked');
      socket.off('smoke_state_updated');
    };
  }, [socket, championshipId, activeBattleId, showAlert]);

  // Sync avatar styling settings via socket when they change
  useEffect(() => {
    if (!socket || !championshipId) return;
    socket.emit('update_avatar_style', {
      championshipId,
      size: avatarSize,
      shape: avatarShape,
      border: avatarBorder
    });
  }, [socket, championshipId, avatarSize, avatarShape, avatarBorder]);

  // Actions
  const handleToggleBgStream = () => {
    const newVal = !bgStreamEnabled;
    setBgStreamEnabled(newVal);
    if (!socket) return;
    socket.emit('toggle_bg_stream', {
      championshipId,
      enabled: newVal
    });
  };
  const handleStartRound = async () => {
    if (!socket || !activeBattleId) return;

    try {
      // 1. Update status to active in backend
      const res = await fetch(`${getApiBaseUrl()}/api/battles/${activeBattleId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'ativa' })
      });

      if (!res.ok) {
        showAlert('ERRO', 'Erro ao ativar batalha no servidor.');
        return;
      }

      // 2. Calculate total judges for the voting gate
      const judgeCount = camp?.participantes?.filter(p => p.role === 'judge' || p.role === 'jurado').length || 0;
      setTotalJudges(judgeCount);
      setConfirmedJudgeIds([]);

      // 3. Emit start battle round event to DJ / Judges
      socket.emit('start_battle_round', {
        championshipId,
        battleId: parseInt(activeBattleId),
        roundNumber: 1,
        totalRounds: parseInt(totalRounds) || 1,
        timerSeconds: indefiniteTimer ? 0 : parseInt(timerSeconds),
        musica,
        totalJudges: judgeCount
      });

      // 4. Automatically switch telão view to active battle
      socket.emit('change_telao_view', {
        championshipId,
        viewMode: 'battle',
        activeBattleId: parseInt(activeBattleId)
      });
      setViewMode('battle');

      // Update manual state
      setEntryIndex(0);
      setTotalEntries(parseInt(totalRounds) * 2 || 2);
      setDancerSlot(0);
      setIsRoundActive(true);

      // Refresh data
      fetchBattles();
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao iniciar batalha.');
    }
  };

  const handleNextEntry = () => {
    if (!socket || !activeBattleId) return;
    const nextIndex = entryIndex + 1;
    if (nextIndex >= totalEntries) return; // already at last entry

    socket.emit('next_entry', {
      championshipId,
      battleId: parseInt(activeBattleId),
      entryIndex: nextIndex,
      totalRounds: parseInt(totalRounds) || 1,
      totalEntries,
      timerSeconds: indefiniteTimer ? 0 : parseInt(timerSeconds),
      musica,
      forceAdvance: false
    });
  };

  const handleForceAdvance = async () => {
    if (!socket || !activeBattleId) return;
    const nextIndex = entryIndex + 1;
    if (nextIndex >= totalEntries) return;

    const confirmed = await showConfirm('FORÇAR AVANÇO', 'Nem todos os jurados confirmaram suas notas. Deseja forçar o avanço da entrada mesmo assim?');
    if (!confirmed) return;

    socket.emit('next_entry', {
      championshipId,
      battleId: parseInt(activeBattleId),
      entryIndex: nextIndex,
      totalRounds: parseInt(totalRounds) || 1,
      totalEntries,
      timerSeconds: indefiniteTimer ? 0 : parseInt(timerSeconds),
      musica,
      forceAdvance: true
    });
  };

  const handleFinishBattle = async () => {
    if (!activeBattleId) return;
    const confirmed = await showConfirm('ENCERRAR BATALHA', 'Deseja encerrar oficialmente esta batalha?');
    if (!confirmed) return;

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/battles/${activeBattleId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'encerrada' })
      });

      if (res.ok) {
        if (socket) {
          socket.emit('stop_timer', { championshipId });
        }
        fetchBattles();
      } else {
        showAlert('ERRO', 'Erro ao finalizar batalha.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePause = () => {
    if (!socket) return;
    socket.emit('toggle_pause', {
      championshipId,
      paused: !paused
    });
  };

  const handleViewChange = (mode) => {
    setViewMode(mode);
    if (!socket) return;
    socket.emit('change_telao_view', {
      championshipId,
      viewMode: mode,
      activeBattleId: parseInt(activeBattleId)
    });
  };

  const handleAdvanceBracketWinners = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/advance-winners`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Vencedores das chaves avançados com sucesso para a próxima fase!');
        fetchBattles();
      } else {
        showAlert('ERRO', 'Erro ao avançar vencedores das chaves.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao avançar vencedores.');
    }
  };

  const handleResetBracketConfirm = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/reset-bracket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Campeonato resetado com sucesso! O chaveamento foi reiniciado do zero.');
        setIsResetBracketModalOpen(false);
        setActiveBattleId(null);
        fetchBattles();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao resetar o chaveamento.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao resetar chaveamento.');
    }
  };

  // Modals callbacks
  const handleGenerateEliminatoryConfirm = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/generate-eliminatory`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Eliminatórias geradas com sucesso!');
        setIsGenerateEliminatoryModalOpen(false);
        fetchBattles();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao gerar eliminatórias.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateBracketConfirm = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/battles/generate-bracket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ campeonato_id: championshipId })
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Chaveamento de playoffs gerado com sucesso!');
        setIsGenerateBracketModalOpen(false);
        fetchBattles();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao gerar chaveamento.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper mappings
  const getParticipantDetails = (userId) => {
    const p = camp?.participantes?.find(part => part.usuario_id == userId);
    return {
      nomeArtistico: p?.nome_artistico || p?.detalhesUsuario?.nome || 'Dançarino',
      crew: p?.crew_grupo || 'Solo / Sem Crew',
      fotoUrl: getImgUrl(p?.detalhesUsuario?.foto_url || '')
    };
  };

  const getAverageScore = (dancerId) => {
    const votesForDancer = liveVotes.filter(v => v.dancarino_id === dancerId);
    if (votesForDancer.length === 0) return '-';
    const sum = votesForDancer.reduce((acc, v) => acc + parseFloat(v.nota_total), 0);
    return (sum / votesForDancer.length).toFixed(2);
  };

  const filteredBattles = battles.filter(b => b.fase === activeTab);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'var(--font-mono)' }}>
        CARREGANDO PAINEL DE CONTROLE...
      </div>
    );
  }

  return (
    <div className="presenter-page-container">
      <style>{`
        .presenter-page-container {
          padding: 1.5rem;
          max-width: 1280px;
          margin: 0 auto;
          width: 100%;
        }
        .presenter-dancer-avatar {
          width: 80px;
          height: 80px;
          transition: all 0.3s;
        }
        .presenter-dancer-name {
          font-size: 1.15rem;
          font-weight: 800;
          margin-top: 0.35rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 160px;
          margin-left: auto;
          margin-right: auto;
        }
        .presenter-dancer-score {
          margin-top: 0.35rem;
          font-size: 1.4rem;
          font-weight: 900;
          font-family: var(--font-mono);
        }
        .presenter-btn-win {
          margin-top: 0.75rem;
          width: 100%;
          font-size: 1.1rem;
          padding: 0.65rem 0.5rem;
          font-weight: 800;
          letter-spacing: 0.05em;
        }
        .presenter-vs-badge {
          font-size: 1.75rem;
          font-family: var(--font-mono);
          font-weight: 900;
          color: var(--text-secondary);
          padding: 0 0.5rem;
        }

        @media (max-width: 768px) {
          .presenter-page-container {
            padding: 0.5rem 0.25rem !important;
            max-width: 100% !important;
            margin: 0 !important;
            width: 100% !important;
          }
          .presenter-page-container .card {
            padding: 0.75rem 0.4rem !important;
            border-radius: 8px !important;
            margin-bottom: 0.75rem !important;
            width: 100% !important;
          }
          .presenter-page-container h1 {
            font-size: 1.1rem !important;
          }
          .presenter-page-container p {
            font-size: 0.8rem !important;
          }
          .presenter-dancer-avatar {
            width: 58px !important;
            height: 58px !important;
          }
          .presenter-dancer-name {
            font-size: 0.9rem !important;
            max-width: 110px !important;
          }
          .presenter-dancer-score {
            font-size: 1.1rem !important;
          }
          .presenter-btn-win {
            font-size: 0.9rem !important;
            padding: 0.45rem 0.2rem !important;
            margin-top: 0.5rem !important;
          }
          .presenter-vs-badge {
            font-size: 1.1rem !important;
            padding: 0 0.2rem !important;
          }
          .presenter-dancer-role {
            font-size: 0.8rem !important;
          }
          .presenter-config-timer-box {
            padding: 0.5rem 0.25rem !important;
          }
          .presenter-config-timer-box label {
            font-size: 0.78rem !important;
          }
          .presenter-config-timer-box input[type="number"] {
            width: 55px !important;
            padding: 0.2rem 0.3rem !important;
            font-size: 0.8rem !important;
          }
          .presenter-dancing-badge {
            font-size: 0.55rem !important;
            padding: 1px 4px !important;
            right: -6px !important;
          }
        }
      `}</style>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ width: '100%' }}>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3rem', letterSpacing: '0.02em', margin: 0 }}>
            CENTRAL DE CONTROLE UNIFICADO
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem', marginBottom: 0 }}>
            Controle de DJ/MC, rounds, telão e classificação em tempo real do campeonato <strong>{camp?.nome}</strong>.
          </p>
        </div>

      </div>

      {/* Top Horizontal Bar for Selected Battle */}
      {!selectedBattle ? (
        <div className="card" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          <Award size={32} style={{ margin: '0 auto 0.5rem', color: 'var(--text-muted)' }} />
          <h3 style={{ fontSize: '1.1rem' }}>Nenhuma Batalha Selecionada</h3>
          <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>Escolha uma batalha na lista abaixo para começar.</p>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', fontFamily: 'var(--font-mono)', color: 'var(--color-primary)' }}>
              BATALHA SELECIONADA (FASE: {selectedBattle.fase.toUpperCase()})
            </span>
            {selectedBattle.status === 'ativa' && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: 'var(--color-danger)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                <Activity size={12} className="animate-pulse" /> Ao Vivo no Telão
              </span>
            )}
          </div>

          {camp?.formato_disputa === '7_to_smoke' ? (
            <div style={{ padding: '0.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(() => {
                const kingId = smokeState?.king;
                const challengerId = smokeState?.challenger;
                const kingDetails = kingId ? getParticipantDetails(kingId) : null;
                const challengerDetails = challengerId ? getParticipantDetails(challengerId) : null;
                const kingScore = smokeState?.scores?.[kingId] || 0;
                const challengerScore = smokeState?.scores?.[challengerId] || 0;
                const isKingOnline = kingId && onlineUserIds.includes(String(kingId));
                const isChallengerOnline = challengerId && onlineUserIds.includes(String(challengerId));

                return (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div style={{ textAlign: 'center', width: '44%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                        <h4 className="presenter-dancer-role" style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--color-warning)', margin: 0 }}>👑 REI</h4>
                        <span style={{ fontSize: '0.65rem', color: isKingOnline ? 'var(--color-success)' : 'var(--text-muted)', fontWeight: 'bold' }}>
                          {isKingOnline ? '●' : '○'}
                        </span>
                      </div>
                      <div 
                        onClick={() => socket.emit('smoke_set_active_dancer', { championshipId, battleId: selectedBattle.id, dancerId: activeDancerId === kingId ? null : kingId })}
                        style={{ cursor: 'pointer', display: 'inline-block', position: 'relative', marginTop: '0.35rem' }}
                      >
                        {kingDetails?.fotoUrl ? (
                          <img src={getImgUrl(kingDetails.fotoUrl)} alt={kingDetails.nomeArtistico} className="presenter-dancer-avatar" style={{ borderRadius: avatarShape === 'round' ? '50%' : '8px', objectFit: 'cover', border: avatarBorder ? `3px solid ${activeDancerId === kingId ? (camp?.cor_lado_a || '#ffb300') : 'var(--border-medium)'}` : 'none', margin: '0 auto', boxShadow: activeDancerId === kingId ? `0 0 15px ${camp?.cor_lado_a || '#ffb300'}` : 'none' }} />
                        ) : (
                          <div className="presenter-dancer-avatar" style={{ borderRadius: avatarShape === 'round' ? '50%' : '8px', backgroundColor: 'var(--border-light)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: avatarBorder ? `3px solid ${activeDancerId === kingId ? (camp?.cor_lado_a || '#ffb300') : 'var(--border-medium)'}` : 'none', margin: '0 auto', boxShadow: activeDancerId === kingId ? `0 0 15px ${camp?.cor_lado_a || '#ffb300'}` : 'none' }}>
                            <User size={24} style={{ color: 'var(--text-secondary)' }} />
                          </div>
                        )}
                        {activeDancerId === kingId && (
                          <span className="presenter-dancing-badge" style={{ position: 'absolute', top: 0, right: -10, backgroundColor: camp?.cor_lado_a || '#ffb300', color: '#000', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }}>DANÇANDO</span>
                        )}
                      </div>
                      <h4 className="presenter-dancer-name">{kingDetails?.nomeArtistico || 'Ninguém'}</h4>
                      <div className="presenter-dancer-score">{kingScore} PTs</div>
                      <button className="btn btn-primary presenter-btn-win" onClick={() => socket.emit('smoke_assign_win', { championshipId, battleId: selectedBattle.id, winnerId: kingId, loserId: challengerId })} disabled={!kingId || !challengerId}>VENCEU</button>
                    </div>

                    <div className="presenter-vs-badge">VS</div>

                    <div style={{ textAlign: 'center', width: '44%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                        <h4 className="presenter-dancer-role" style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-secondary)', margin: 0 }}>⚔️ DESAFIANTE</h4>
                        <span style={{ fontSize: '0.65rem', color: isChallengerOnline ? 'var(--color-success)' : 'var(--text-muted)', fontWeight: 'bold' }}>
                          {isChallengerOnline ? '●' : '○'}
                        </span>
                      </div>
                      <div 
                        onClick={() => socket.emit('smoke_set_active_dancer', { championshipId, battleId: selectedBattle.id, dancerId: activeDancerId === challengerId ? null : challengerId })}
                        style={{ cursor: 'pointer', display: 'inline-block', position: 'relative', marginTop: '0.35rem' }}
                      >
                        {challengerDetails?.fotoUrl ? (
                          <img src={getImgUrl(challengerDetails.fotoUrl)} alt={challengerDetails.nomeArtistico} className="presenter-dancer-avatar" style={{ borderRadius: avatarShape === 'round' ? '50%' : '8px', objectFit: 'cover', border: avatarBorder ? `3px solid ${activeDancerId === challengerId ? (camp?.cor_lado_b || '#3b82f6') : 'var(--border-medium)'}` : 'none', margin: '0 auto', boxShadow: activeDancerId === challengerId ? `0 0 15px ${camp?.cor_lado_b || '#3b82f6'}` : 'none' }} />
                        ) : (
                          <div className="presenter-dancer-avatar" style={{ borderRadius: avatarShape === 'round' ? '50%' : '8px', backgroundColor: 'var(--border-light)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: avatarBorder ? `3px solid ${activeDancerId === challengerId ? (camp?.cor_lado_b || '#3b82f6') : 'var(--border-medium)'}` : 'none', margin: '0 auto', boxShadow: activeDancerId === challengerId ? `0 0 15px ${camp?.cor_lado_b || '#3b82f6'}` : 'none' }}>
                            <User size={24} style={{ color: 'var(--text-secondary)' }} />
                          </div>
                        )}
                        {activeDancerId === challengerId && (
                          <span className="presenter-dancing-badge" style={{ position: 'absolute', top: 0, right: -10, backgroundColor: camp?.cor_lado_b || '#3b82f6', color: '#fff', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }}>DANÇANDO</span>
                        )}
                      </div>
                      <h4 className="presenter-dancer-name">{challengerDetails?.nomeArtistico || 'Ninguém'}</h4>
                      <div className="presenter-dancer-score">{challengerScore} PTs</div>
                      <button className="btn btn-primary presenter-btn-win" onClick={() => socket.emit('smoke_assign_win', { championshipId, battleId: selectedBattle.id, winnerId: challengerId, loserId: kingId })} disabled={!kingId || !challengerId}>VENCEU</button>
                    </div>
                  </div>
                );
              })()}
              
              <div style={{ marginTop: '0.75rem', textAlign: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-medium)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '0.75rem' }}>⏰ Configuração e Timer</h4>
                
                <div className="presenter-config-timer-box" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.75rem', padding: '0.75rem', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Tempo:</label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', cursor: 'pointer', fontSize: '0.8rem' }}>
                      <input type="radio" checked={smokeHasTimeLimit} onChange={() => setSmokeHasTimeLimit(true)} /> Com Tempo
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', cursor: 'pointer', fontSize: '0.8rem' }}>
                      <input type="radio" checked={!smokeHasTimeLimit} onChange={() => setSmokeHasTimeLimit(false)} /> Sem Tempo
                    </label>
                  </div>
                  
                  {smokeHasTimeLimit && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Minutos:</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        value={smokeTimeLimitMinutes} 
                        onChange={(e) => setSmokeTimeLimitMinutes(e.target.value)}
                        style={{ width: '60px', padding: '0.2rem 0.4rem', fontSize: '0.85rem' }}
                      />
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Vitórias Alvo:</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={smokeTargetScore} 
                      onChange={(e) => setSmokeTargetScore(e.target.value)}
                      style={{ width: '60px', padding: '0.2rem 0.4rem', fontSize: '0.85rem' }}
                      title="Deixe 0 para vitória apenas por fim de tempo"
                    />
                  </div>
                  
                  <button 
                    className="btn"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', fontWeight: 'bold', backgroundColor: 'var(--color-info)', color: '#000' }}
                    onClick={() => socket.emit('smoke_update_config', { championshipId, battleId: selectedBattle.id, hasTimeLimit: smokeHasTimeLimit, timeLimitMinutes: smokeTimeLimitMinutes, targetScore: smokeTargetScore })}
                  >
                    Salvar Regras
                  </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  {smokeHasTimeLimit && (
                    <button 
                      className="btn"
                      style={{ backgroundColor: 'var(--color-primary)', color: '#000', fontWeight: 'bold' }}
                      onClick={() => socket.emit('smoke_start_global_timer', { championshipId, battleId: selectedBattle.id, durationMinutes: smokeTimeLimitMinutes })}
                    >
                      Iniciar Contagem ({smokeTimeLimitMinutes} Min)
                    </button>
                  )}
                  <button 
                    className="btn"
                    style={{ backgroundColor: 'transparent', color: 'var(--color-danger)', border: '1px solid var(--color-danger)', fontWeight: 'bold' }}
                    onClick={() => {
                      if (window.confirm("Encerrar a batalha agora e coroar como campeão quem tem mais vitórias?")) {
                         socket.emit('smoke_end_by_timeout', { championshipId, battleId: selectedBattle.id });
                      }
                    }}
                  >
                    Encerrar Batalha (Timeout)
                  </button>
                </div>
              </div>

              {/* Leaderboard and Reset Control */}
              <div style={{ marginTop: '0.5rem', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-medium)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: '700', margin: 0 }}>📊 Controle de Resultados (Ranking)</h4>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <button 
                      className="btn"
                      style={{ backgroundColor: 'var(--bg-card)', color: 'var(--color-primary)', border: '1px solid var(--color-primary)', fontWeight: 'bold', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                      onClick={() => {
                        if (window.confirm('Carregar todos os dançarinos inscritos no campeonato para esta batalha 7 to Smoke? Isso substituirá a lista atual.')) {
                          socket.emit('smoke_load_participants', { championshipId, battleId: selectedBattle.id });
                        }
                      }}
                    >
                      Carregar Dançarinos
                    </button>
                    <button 
                      className="btn"
                      style={{ backgroundColor: 'var(--bg-card)', color: 'var(--color-danger)', border: '1px solid var(--color-danger)', fontWeight: 'bold', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                      onClick={() => {
                        if (window.confirm('Tem certeza que deseja resetar o 7 to Smoke? Todos os pontos voltarão para zero!')) {
                          socket.emit('smoke_reset_battle', { championshipId, battleId: selectedBattle.id });
                        }
                      }}
                    >
                      Resetar 7 to Smoke
                    </button>
                  </div>
                </div>
                
                {smokeState && smokeState.scores ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                          <th style={{ padding: '0.4rem 0.25rem', width: '40px' }}>Pos</th>
                          <th style={{ padding: '0.4rem 0.25rem' }}>Dançarino</th>
                          <th style={{ padding: '0.4rem 0.25rem', textAlign: 'right' }}>Pontos</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(smokeState.scores)
                          .sort(([, scoreA], [, scoreB]) => scoreB - scoreA)
                          .map(([userId, score], index) => {
                            const d = getParticipantDetails(userId);
                            return (
                              <tr key={userId} style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: index === 0 && score > 0 ? 'rgba(255, 179, 0, 0.1)' : 'transparent' }}>
                                <td style={{ padding: '0.5rem 0.25rem', fontWeight: 'bold', color: index === 0 && score > 0 ? 'var(--color-warning)' : 'var(--text-secondary)' }}>
                                  {index + 1}º
                                </td>
                                <td style={{ padding: '0.5rem 0.25rem', fontWeight: '600' }}>
                                  {d?.nomeArtistico || 'Desconhecido'} {userId == smokeState.king ? '👑' : userId == smokeState.challenger ? '⚔️' : ''}
                                </td>
                                <td style={{ padding: '0.5rem 0.25rem', textAlign: 'right', fontWeight: '900', fontFamily: 'var(--font-mono)', color: index === 0 && score > 0 ? 'var(--color-warning)' : 'var(--text-primary)' }}>
                                  {score}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1rem', fontStyle: 'italic', fontSize: '0.9rem' }}>
                    Nenhum dançarino na batalha. Clique em "Carregar Dançarinos" para iniciar a fila.
                  </div>
                )}
              </div>
            </div>
          ) : (
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', margin: '0.5rem 0' }}>
            
            {/* Dancer 1 */}
            {(() => {
              const d1 = selectedBattle.competidores?.[0] ? getParticipantDetails(selectedBattle.competidores[0].usuario_id) : null;
              return (
                <div style={{ textAlign: 'center', width: '40%' }}>
                  {d1?.fotoUrl ? (
                    <img src={getImgUrl(d1.fotoUrl)} alt={d1.nomeArtistico} style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-medium)', margin: '0 auto 0.5rem' }} />
                  ) : (
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--border-light)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 0.5rem' }}>
                      <User size={24} style={{ color: 'var(--text-secondary)' }} />
                    </div>
                  )}
                  <h4 style={{ fontSize: '1rem', fontWeight: '700' }}>{d1?.nomeArtistico || 'Bye'}</h4>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{d1?.crew}</p>
                  <div style={{ marginTop: '0.5rem', fontSize: '1.35rem', fontWeight: '900', fontFamily: 'var(--font-mono)' }}>
                    {selectedBattle.competidores?.[0] ? getAverageScore(selectedBattle.competidores[0].usuario_id) : '-'}
                  </div>
                  <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Nota Média</span>
                </div>
              );
            })()}

            <div style={{ fontSize: '1.25rem', fontFamily: 'var(--font-mono)', fontWeight: '300', color: 'var(--text-secondary)' }}>
              VS
            </div>

            {/* Dancer 2 */}
            {(() => {
              const d2 = selectedBattle.competidores?.[1] ? getParticipantDetails(selectedBattle.competidores[1].usuario_id) : null;
              return (
                <div style={{ textAlign: 'center', width: '40%' }}>
                  {d2?.fotoUrl ? (
                    <img src={getImgUrl(d2.fotoUrl)} alt={d2.nomeArtistico} style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-medium)', margin: '0 auto 0.5rem' }} />
                  ) : (
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--border-light)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 0.5rem' }}>
                      <User size={24} style={{ color: 'var(--text-secondary)' }} />
                    </div>
                  )}
                  <h4 style={{ fontSize: '1' + 'rem', fontWeight: '700' }}>{d2?.nomeArtistico || 'Bye'}</h4>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{d2?.crew}</p>
                  <div style={{ marginTop: '0.5rem', fontSize: '1.35rem', fontWeight: '900', fontFamily: 'var(--font-mono)' }}>
                    {selectedBattle.competidores?.[1] ? getAverageScore(selectedBattle.competidores[1].usuario_id) : '-'}
                  </div>
                  <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Nota Média</span>
                </div>
              );
            })()}

          </div>
          )}
        </div>
      )}

      <div style={{ width: '100%' }}>
        {camp?.formato_disputa !== '7_to_smoke' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', marginBottom: '1.5rem' }}>
          
          {/* Phase tab select */}
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-card)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', display: 'flex', gap: '8px', alignItems: 'center', margin: 0 }}>
              <List size={16} /> SELECIONAR FASE E BATALHA
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: '0.5rem', fontWeight: 'normal' }}>
                ({filteredBattles.length} batalhas)
              </span>
            </h3>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                onClick={() => setActiveTab('eliminatoria')}
                className="btn" 
                style={{ 
                  padding: '0.5rem 1rem', 
                  fontSize: '0.8rem',
                  backgroundColor: activeTab === 'eliminatoria' ? 'var(--text-primary)' : 'transparent',
                  color: activeTab === 'eliminatoria' ? 'var(--bg-primary)' : 'var(--text-primary)',
                  border: '1px solid var(--border-medium)',
                  fontWeight: activeTab === 'eliminatoria' ? 'bold' : 'normal'
                }}
              >
                Eliminatória
              </button>
              <button 
                onClick={() => setActiveTab('chaves')}
                className="btn" 
                style={{ 
                  padding: '0.5rem 1rem', 
                  fontSize: '0.8rem',
                  backgroundColor: activeTab === 'chaves' ? 'var(--text-primary)' : 'transparent',
                  color: activeTab === 'chaves' ? 'var(--bg-primary)' : 'var(--text-primary)',
                  border: '1px solid var(--border-medium)',
                  fontWeight: activeTab === 'chaves' ? 'bold' : 'normal'
                }}
              >
                Playoffs (Chaves)
              </button>
            </div>
          </div>

          {/* Battles List (Horizontal Scroll) */}
          <div className="custom-scrollbar" style={{ display: 'flex', overflowX: 'auto', padding: '1rem', gap: '1rem', backgroundColor: 'var(--bg-secondary)', minHeight: '120px' }}>
            {filteredBattles.length === 0 ? (
              <div style={{ width: '100%', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem 0' }}>
                Nenhuma batalha encontrada nesta fase.
              </div>
            ) : (
              filteredBattles.map(b => {
                const isSelected = activeBattleId === b.id;
                const d1 = b.competidores?.[0] ? getParticipantDetails(b.competidores[0].usuario_id) : null;
                const d2 = b.competidores?.[1] ? getParticipantDetails(b.competidores[1].usuario_id) : null;
                
                return (
                  <div 
                    key={b.id} 
                    onClick={() => setActiveBattleId(b.id)}
                    style={{ 
                      minWidth: '280px',
                      maxWidth: '320px',
                      padding: '0.75rem 1rem',
                      borderRadius: '6px',
                      border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--border-medium)'}`,
                      backgroundColor: isSelected ? 'rgba(255, 179, 0, 0.05)' : 'var(--bg-card)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      boxShadow: isSelected ? '0 0 0 1px var(--color-primary)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1, overflow: 'hidden' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                          #{b.bracket_slot || b.id}
                        </span>
                        <span style={{ 
                          fontSize: '0.65rem', 
                          padding: '1px 4px',
                          borderRadius: '3px',
                          fontWeight: 'bold',
                          textTransform: 'uppercase',
                          backgroundColor: b.status === 'ativa' ? 'var(--color-danger)' : b.status === 'encerrada' ? 'var(--border-medium)' : 'var(--color-primary-dark)',
                          color: '#fff'
                        }}>
                          {b.status === 'ativa' ? 'Ao Vivo' : b.status === 'encerrada' ? 'Fim' : 'Pendente'}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.85rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {d1?.nomeArtistico || 'Bye'} vs {d2?.nomeArtistico || 'Bye'}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
        )}

        {/* Right Side: Main Controls & Scores */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* 1. If battle is selected, show control panel */}
          {selectedBattle && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Grid: DJ / MC controls */}
              <div className="grid grid-cols-2" style={{ display: 'grid', gridTemplateColumns: camp?.formato_disputa === '7_to_smoke' ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
                
                {/* DJ Controls Card */}
                {camp?.formato_disputa !== '7_to_smoke' && (
                <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Music size={16} /> CONTROLE DO CRONÔMETRO
                    </h3>

                    <div className="grid grid-cols-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Nº de Rounds</label>
                        <input
                          type="number"
                          className="form-input"
                          value={totalRounds}
                          onChange={(e) => setTotalRounds(e.target.value)}
                          min="1"
                          max="10"
                          style={{ padding: '0.5rem' }}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Tempo/Entrada (Seg)</label>
                        <input
                          type="number"
                          className="form-input"
                          value={timerSeconds}
                          onChange={(e) => setTimerSeconds(e.target.value)}
                          min="10"
                          disabled={indefiniteTimer}
                          style={{ padding: '0.5rem', opacity: indefiniteTimer ? 0.4 : 1 }}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                      <input
                        type="checkbox"
                        id="indefinite-timer"
                        checked={indefiniteTimer}
                        onChange={(e) => setIndefiniteTimer(e.target.checked)}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <label htmlFor="indefinite-timer" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        Tempo indefinido (MC controla a passagem)
                      </label>
                    </div>

                    <div style={{ padding: '0.5rem 0.75rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', border: '1px solid var(--border-light)' }}>
                      <strong style={{ color: 'var(--text-primary)' }}>{totalRounds} round{totalRounds > 1 ? 's' : ''}</strong> = <strong style={{ color: 'var(--color-primary)' }}>{totalRounds * 2} entradas</strong> totais
                      {indefiniteTimer ? ' · Sem timer — MC avança manualmente' : ` · ${timerSeconds}s por entrada`}
                    </div>

                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '0.75rem' }}>Faixa de Música</label>
                      <input
                        type="text"
                        className="form-input"
                        value={musica}
                        onChange={(e) => setMusica(e.target.value)}
                        placeholder="Nome da música..."
                        style={{ padding: '0.5rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={handleStartRound}
                        className="btn btn-primary"
                        style={{ flex: 1, padding: '0.6rem', fontSize: '0.8rem', display: 'flex', gap: '4px' }}
                      >
                        <Play size={14} /> Iniciar Round
                      </button>
                      <button
                        onClick={handleTogglePause}
                        className={`btn ${paused ? 'btn-primary' : 'btn-danger'}`}
                        style={{ flex: 1, padding: '0.6rem', fontSize: '0.8rem', display: 'flex', gap: '4px', backgroundColor: paused ? '' : '#3a1a1a', borderColor: paused ? '' : 'var(--color-danger)', color: paused ? '' : 'var(--color-danger)' }}
                      >
                        {paused ? <Play size={14} /> : <Pause size={14} />}
                        {paused ? 'Retomar' : 'Pausar'}
                      </button>
                    </div>

                    <button
                      onClick={handleNextEntry}
                      disabled={!isRoundActive || entryIndex >= totalEntries - 1 || (totalJudges > 0 && confirmedJudgeIds.length < totalJudges)}
                      className="btn btn-secondary"
                      style={{ width: '100%', padding: '0.6rem', fontSize: '0.8rem', display: 'flex', gap: '4px', opacity: (!isRoundActive || entryIndex >= totalEntries - 1 || (totalJudges > 0 && confirmedJudgeIds.length < totalJudges)) ? 0.4 : 1, backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-medium)' }}
                    >
                      <SkipForward size={14} /> Avançar Entrada {isRoundActive ? `(${entryIndex + 1}/${totalEntries})` : ''}
                    </button>

                    {/* Judge Confirmation Status */}
                    {isRoundActive && totalJudges > 0 && (
                      <div style={{
                        padding: '0.75rem',
                        backgroundColor: confirmedJudgeIds.length >= totalJudges ? 'rgba(52, 199, 89, 0.1)' : 'rgba(255, 149, 0, 0.1)',
                        border: `1px solid ${confirmedJudgeIds.length >= totalJudges ? 'var(--color-success)' : 'var(--color-primary)'}`,
                        borderRadius: '6px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 'bold', textTransform: 'uppercase', color: confirmedJudgeIds.length >= totalJudges ? 'var(--color-success)' : 'var(--color-primary)' }}>
                            {confirmedJudgeIds.length >= totalJudges ? '✅ Todos os jurados confirmaram' : `⏳ Aguardando jurados (${confirmedJudgeIds.length}/${totalJudges})`}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          {camp?.participantes?.filter(p => p.role === 'judge' || p.role === 'jurado').map(judge => {
                            const isConfirmed = confirmedJudgeIds.includes(judge.usuario_id);
                            const isJudgeOnline = onlineUserIds.includes(String(judge.usuario_id));
                            return (
                              <span key={judge.usuario_id} style={{
                                fontSize: '0.7rem',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontWeight: '600',
                                backgroundColor: isConfirmed ? 'var(--color-success)' : isJudgeOnline ? 'rgba(34, 197, 94, 0.15)' : 'var(--bg-secondary)',
                                color: isConfirmed ? '#fff' : isJudgeOnline ? 'var(--color-success)' : 'var(--text-secondary)',
                                border: `1px solid ${isConfirmed ? 'var(--color-success)' : isJudgeOnline ? 'rgba(34, 197, 94, 0.4)' : 'var(--border-light)'}`,
                                transition: 'all 0.3s ease',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}>
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: isJudgeOnline ? 'var(--color-success)' : '#666' }} />
                                {isConfirmed ? '✓' : '⏳'} {judge.nome_artistico || judge.detalhesUsuario?.nome || `Jurado ${judge.usuario_id}`}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Force Advance button (emergency) */}
                    {isRoundActive && totalJudges > 0 && confirmedJudgeIds.length < totalJudges && entryIndex < totalEntries - 1 && (
                      <button
                        onClick={handleForceAdvance}
                        className="btn"
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          fontSize: '0.75rem',
                          display: 'flex',
                          gap: '4px',
                          backgroundColor: 'rgba(255, 149, 0, 0.1)',
                          color: 'var(--color-primary)',
                          border: '1px solid var(--color-primary)',
                          opacity: 0.8
                        }}
                      >
                        <AlertTriangle size={14} /> Forçar Avanço (Emergência)
                      </button>
                    )}

                    {selectedBattle.status !== 'encerrada' && (
                      <button
                        onClick={handleFinishBattle}
                        className="btn btn-danger"
                        style={{ width: '100%', padding: '0.6rem', fontSize: '0.8rem', display: 'flex', gap: '4px', backgroundColor: '#3f1515', borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
                      >
                        <Check size={14} /> Encerrar Batalha
                      </button>
                    )}
                  </div>
                </div>
                )}

                {/* MC Controls (Telao Mirrors) */}
                <div className="card">
                  <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <List size={16} /> VISTA DO TELÃO (MC)
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    Selecione qual tela espelhar no telão em tempo real:
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleViewChange('brackets')}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: viewMode === 'brackets' ? 'var(--text-primary)' : 'var(--bg-secondary)',
                        color: viewMode === 'brackets' ? 'var(--bg-primary)' : 'var(--text-primary)',
                        border: '1px solid var(--border-medium)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem'
                      }}
                    >
                      <Eye size={14} style={{ marginRight: '0.25rem' }} /> Mostrar Chaves / Bracket
                    </button>

                    <button
                      onClick={() => handleViewChange('scoreboard')}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: viewMode === 'scoreboard' ? 'var(--text-primary)' : 'var(--bg-secondary)',
                        color: viewMode === 'scoreboard' ? 'var(--bg-primary)' : 'var(--text-primary)',
                        border: '1px solid var(--border-medium)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem'
                      }}
                    >
                      <List size={14} style={{ marginRight: '0.25rem' }} /> Mostrar Classificação
                    </button>

                    <button
                      onClick={() => handleViewChange('battle')}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: viewMode === 'battle' ? 'var(--text-primary)' : 'var(--bg-secondary)',
                        color: viewMode === 'battle' ? 'var(--bg-primary)' : 'var(--text-primary)',
                        border: '1px solid var(--border-medium)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem'
                      }}
                    >
                      <SkipForward size={14} style={{ marginRight: '0.25rem' }} /> Mostrar Batalha e Tempo
                    </button>

                    <button
                      onClick={() => handleViewChange('battle_results')}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: viewMode === 'battle_results' ? 'var(--text-primary)' : 'var(--bg-secondary)',
                        color: viewMode === 'battle_results' ? 'var(--bg-primary)' : 'var(--text-primary)',
                        border: '1px solid var(--border-medium)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem'
                      }}
                    >
                      <Check size={14} style={{ marginRight: '0.25rem' }} /> Mostrar Resultados (Retângulos)
                    </button>

                    <button
                      onClick={() => handleViewChange('qrcodes')}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: viewMode === 'qrcodes' ? 'var(--text-primary)' : 'var(--bg-secondary)',
                        color: viewMode === 'qrcodes' ? 'var(--bg-primary)' : 'var(--text-primary)',
                        border: '1px solid var(--border-medium)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem'
                      }}
                    >
                      <ShieldAlert size={14} style={{ marginRight: '0.25rem' }} /> Mostrar QR Codes Acesso
                    </button>

                    <button
                      onClick={() => handleViewChange('sponsors')}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: viewMode === 'sponsors' ? 'var(--color-success)' : 'var(--bg-secondary)',
                        color: viewMode === 'sponsors' ? '#000' : 'var(--color-success)',
                        border: '1px solid var(--color-success)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem',
                        fontWeight: 'bold'
                      }}
                    >
                      <Award size={14} style={{ marginRight: '0.25rem' }} /> 🤝 Patrocinadores (Slider)
                    </button>

                    <button
                      onClick={() => handleViewChange('champion')}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: viewMode === 'champion' ? 'var(--color-primary)' : 'var(--bg-secondary)',
                        color: viewMode === 'champion' ? '#000' : 'var(--color-primary)',
                        border: '1px solid var(--color-primary)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem',
                        fontWeight: 'bold'
                      }}
                    >
                      <Trophy size={14} style={{ marginRight: '0.25rem' }} /> 🏆 Mostrar Tela do Campeão / Pódio
                    </button>

                    <button
                      onClick={() => handleViewChange('live_camera')}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: viewMode === 'live_camera' ? 'var(--color-danger)' : 'var(--bg-secondary)',
                        color: viewMode === 'live_camera' ? '#fff' : 'var(--text-primary)',
                        border: viewMode === 'live_camera' ? '1px solid var(--color-danger)' : '1px solid var(--border-medium)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem',
                        boxShadow: viewMode === 'live_camera' ? '0 0 12px rgba(225, 29, 72, 0.45)' : 'none',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Video size={14} style={{ marginRight: '0.25rem' }} />
                      {viewMode === 'live_camera' ? '⏹ Parar Câmera Ao Vivo' : '📹 Câmera Ao Vivo (Plano de Fundo)'}
                    </button>

                    {/* Separator */}
                    <div style={{ borderTop: '1px solid var(--border-light)', margin: '0.25rem 0' }} />

                    {/* Background Stream Toggle */}
                    <button
                      onClick={handleToggleBgStream}
                      className="btn"
                      style={{
                        justifyContent: 'start',
                        backgroundColor: bgStreamEnabled ? 'var(--color-danger)' : 'var(--bg-secondary)',
                        color: bgStreamEnabled ? '#fff' : 'var(--text-primary)',
                        border: bgStreamEnabled ? '1px solid var(--color-danger)' : '1px solid var(--border-medium)',
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem',
                        boxShadow: bgStreamEnabled ? '0 0 12px rgba(225, 29, 72, 0.45)' : 'none',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {bgStreamEnabled ? <VideoOff size={14} style={{ marginRight: '0.25rem' }} /> : <Video size={14} style={{ marginRight: '0.25rem' }} />}
                      {bgStreamEnabled ? '⏹ Desativar Transmissão de Fundo' : '📹 Transmissão de Fundo (Ao Vivo)'}
                    </button>

                    {/* Avatar Customization */}
                    <div style={{ borderTop: '1px solid var(--border-light)', margin: '1rem 0 0.5rem 0', paddingTop: '0.75rem' }}>
                      <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>Configuração do Dançarino no Telão</h4>
                      
                      <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label className="form-label" style={{ fontSize: '0.75rem', display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span>Tamanho do Avatar</span>
                          <span style={{ color: 'var(--text-primary)' }}>{avatarSize}px</span>
                        </label>
                        <input
                          type="range"
                          min="80"
                          max="300"
                          value={avatarSize}
                          onChange={(e) => setAvatarSize(Number(e.target.value))}
                          style={{ width: '100%', cursor: 'pointer' }}
                        />
                      </div>
                      
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Formato:</label>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                              <input type="radio" name="avatar_shape" value="round" checked={avatarShape === 'round'} onChange={() => setAvatarShape('round')} /> Redondo
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                              <input type="radio" name="avatar_shape" value="square" checked={avatarShape === 'square'} onChange={() => setAvatarShape('square')} /> Quadrado
                            </label>
                          </div>
                        </div>
                        
                        <div style={{ borderLeft: '1px solid var(--border-light)', height: '20px' }}></div>
                        
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                          <input type="checkbox" checked={avatarBorder} onChange={(e) => setAvatarBorder(e.target.checked)} /> Com Borda
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Real-time judges table */}
              {camp?.formato_disputa !== '7_to_smoke' && (
              <div className="card">
                <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={16} /> NOTAS DO ROUND AO VIVO
                </h3>

                {liveVotes.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                    Nenhum voto recebido para esta batalha ainda. Inicie o round para receber avaliações dos jurados.
                  </p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                          <th style={{ padding: '0.4rem 0.25rem' }}>Jurado</th>
                          <th style={{ padding: '0.4rem 0.25rem' }}>Dançarino</th>
                          <th style={{ padding: '0.4rem 0.25rem', textAlign: 'center' }}>Corpo</th>
                          <th style={{ padding: '0.4rem 0.25rem', textAlign: 'center' }}>Mente</th>
                          <th style={{ padding: '0.4rem 0.25rem', textAlign: 'center' }}>Alma</th>
                          <th style={{ padding: '0.4rem 0.25rem', textAlign: 'right' }}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {liveVotes.map((v) => {
                          const dancer = getParticipantDetails(v.dancarino_id);
                          return (
                            <tr key={v.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                              <td style={{ padding: '0.5rem 0.25rem', fontWeight: '500' }}>
                                {v.jurado?.nome || 'Jurado'}
                              </td>
                              <td style={{ padding: '0.5rem 0.25rem', color: 'var(--text-primary)' }}>
                                {dancer.nomeArtistico}
                              </td>
                              <td style={{ padding: '0.5rem 0.25rem', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
                                {parseFloat(v.nota_corpo).toFixed(1)}
                              </td>
                              <td style={{ padding: '0.5rem 0.25rem', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
                                {parseFloat(v.nota_mente).toFixed(1)}
                              </td>
                              <td style={{ padding: '0.5rem 0.25rem', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
                                {parseFloat(v.nota_alma).toFixed(1)}
                              </td>
                              <td style={{ padding: '0.5rem 0.25rem', textAlign: 'right', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--color-success)' }}>
                                {parseFloat(v.nota_total).toFixed(1)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              )}

            </div>
          )}

          {/* Phase Management bottom card */}
          {camp && camp.formato_disputa !== '7_to_smoke' && (
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Award size={16} style={{ color: 'var(--color-primary)' }} /> GERENCIADOR DE ESTÁGIOS E CRIAÇÃO DE BATALHAS
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Configure as eliminatórias classificatórias ou feche a classificação para gerar as chaves oficiais de playoffs.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '4px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>INSCRITOS</span>
                  <h3 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-mono)' }}>
                    {camp.participantes?.filter(p => p.role === 'dancer' || p.role === 'dancarino').length || 0}
                  </h3>
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '4px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>BYPASS</span>
                  <h3 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-mono)', color: 'var(--color-primary)' }}>
                    {camp.participantes?.filter(p => (p.role === 'dancer' || p.role === 'dancarino') && p.is_bypass).length || 0}
                  </h3>
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '4px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>FATOR ELIMINATÓRIA</span>
                  <h3 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-mono)' }}>
                    {camp.participantes?.filter(p => (p.role === 'dancer' || p.role === 'dancarino') && !p.is_bypass).length || 0}
                  </h3>
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '4px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>VAGAS CHAVEAMENTO</span>
                  <h3 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-mono)' }}>
                    {camp.tamanho_chaveamento || 8}
                  </h3>
                </div>
              </div>

              <div className="action-buttons-container" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setIsGenerateEliminatoryModalOpen(true)}
                  className="btn btn-secondary"
                  style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                >
                  <Users size={14} /> Gerar Batalhas Classificatórias
                </button>
                
                <button
                  onClick={() => setIsGenerateBracketModalOpen(true)}
                  className="btn btn-primary"
                  style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                >
                  <Trophy size={14} /> Finalizar Classificatória & Gerar Bracket
                </button>

                <button
                  onClick={handleAdvanceBracketWinners}
                  className="btn btn-secondary"
                  style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '0.5rem 1rem', fontSize: '0.8rem', borderColor: 'var(--color-primary)', color: 'var(--color-primary)', fontWeight: 'bold' }}
                >
                  <Trophy size={14} /> 🏆 Avançar Vencedores das Chaves
                </button>

                <button
                  onClick={() => setIsResetBracketModalOpen(true)}
                  className="btn btn-secondary"
                  style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '0.5rem 1rem', fontSize: '0.8rem', borderColor: 'var(--color-danger)', color: 'var(--color-danger)', fontWeight: 'bold' }}
                >
                  <RefreshCw size={14} /> 🔄 Resetar Campeonato / Do Zero
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Confirm Modals */}
      <ConfirmModal 
        isOpen={isGenerateEliminatoryModalOpen} 
        onClose={() => setIsGenerateEliminatoryModalOpen(false)} 
        onConfirm={handleGenerateEliminatoryConfirm}
        title="Gerar Baterias de Eliminatórias" 
        message="Deseja gerar as baterias de eliminatórias para os dançarinos não-bypass? Isso substituirá eliminatórias anteriores." 
      />

      <ConfirmModal 
        isOpen={isGenerateBracketModalOpen} 
        onClose={() => setIsGenerateBracketModalOpen(false)} 
        onConfirm={handleGenerateBracketConfirm}
        title="Iniciar Chaves Oficiais" 
        message="Deseja iniciar as chaves oficiais para esta competição (seeding dos dançarinos bypass + classificados por pontuação)?" 
      />

      <ConfirmModal 
        isOpen={isResetBracketModalOpen} 
        onClose={() => setIsResetBracketModalOpen(false)} 
        onConfirm={handleResetBracketConfirm}
        title="Resetar Campeonato do Zero" 
        message="ATENÇÃO: Deseja REALMENTE resetar todo o campeonato? Todas as batalhas, notas e votos acumulados serão apagados permanentemente para começar o chaveamento do zero!" 
      />

      {/* Embedded Animations helper styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.85); }
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}} />

    </div>
  );
}
