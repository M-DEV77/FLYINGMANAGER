import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Play, Pause, List, Music, User, Mic, SkipForward, ChevronRight, CheckCircle2, Clock, Zap, AlertTriangle, Check } from 'lucide-react';
import { useModal } from '../context/ModalContext';
import { getImgUrl } from '../utils/imageUrl';
import { getApiUrl } from '../utils/apiConfig';

export default function Mc({ championshipId }) {
  const { token, user } = useAuth();
  const socket = useSocket();
  const { showAlert, showConfirm } = useModal();

  // Championship & Battle Data
  const [camp, setCamp] = useState(null);
  const [allBattles, setAllBattles] = useState([]);
  const [activeBattle, setActiveBattle] = useState(null);
  const [selectedBattleId, setSelectedBattleId] = useState('');
  const [loading, setLoading] = useState(true);

  // Config Controls for Starting Rounds (Matching Photo)
  const [roundsConfig, setRoundsConfig] = useState(1);
  const [timerConfig, setTimerConfig] = useState(45);
  const [indefiniteTimer, setIndefiniteTimer] = useState(false);
  const [musica, setMusica] = useState('');

  // Active Round Tracking & Real-time State
  const [paused, setPaused] = useState(false);
  const [isRoundActive, setIsRoundActive] = useState(false);
  const [entryIndex, setEntryIndex] = useState(0);
  const [totalEntries, setTotalEntries] = useState(2);
  const [totalRounds, setTotalRounds] = useState(1);
  const [roundNumber, setRoundNumber] = useState(1);
  const [dancerSlot, setDancerSlot] = useState(0); // 0 = dancer1, 1 = dancer2

  // Judge Gate Status
  const [totalJudges, setTotalJudges] = useState(0);
  const [confirmedJudgeIds, setConfirmedJudgeIds] = useState([]);

  // Round Notification Banner
  const [roundNotification, setRoundNotification] = useState(null);

  // Timer state
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);

  const fetchDetails = async () => {
    try {
      const res = await fetch(getApiUrl(`/api/championships/${championshipId}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCamp(data);
        setAllBattles(data.batalhas || []);

        const judges = data.participantes?.filter(p => p.role === 'judge' || p.role === 'jurado') || [];
        setTotalJudges(judges.length);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = (seconds) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!seconds || seconds <= 0) { setTimer(0); return; }
    setTimer(seconds);
    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    fetchDetails();
    if (!socket || !championshipId) return;
    socket.emit('join_championship', {
      championshipId,
      userId: user?.id,
      role: 'mc'
    });

    // Pre-round notification
    socket.on('round_notification', ({ battleId, roundNumber, dancer1Name, dancer2Name }) => {
      setRoundNotification({ battleId, roundNumber, dancer1Name, dancer2Name });
    });

    // Sync round started
    socket.on('round_started', ({ battleId, roundNumber, totalRounds, totalEntries, entryIndex, dancerSlot, timerSeconds, musica }) => {
      setRoundNotification(null);
      setEntryIndex(entryIndex ?? 0);
      setTotalEntries(totalEntries ?? 2);
      setTotalRounds(totalRounds ?? 1);
      setRoundNumber(roundNumber ?? 1);
      setDancerSlot(dancerSlot ?? 0);
      setTimerSeconds(timerSeconds ?? 0);
      setMusica(musica || '');
      setIsRoundActive(true);
      setPaused(false);
      setConfirmedJudgeIds([]);
      startTimer(timerSeconds);

      fetch(getApiUrl(`/api/battles/${battleId}`))
        .then(res => res.json())
        .then(data => {
          setActiveBattle(data);
          if (data) setSelectedBattleId(data.id);
        });
    });

    // Sync pause state
    socket.on('pause_toggled', ({ paused }) => {
      setPaused(paused);
    });

    // Sync entry advance
    socket.on('entry_advanced', ({ battleId, roundNumber, totalRounds, entryIndex, totalEntries, dancerSlot, timerSeconds, musica }) => {
      setEntryIndex(entryIndex);
      setTotalEntries(totalEntries);
      setTotalRounds(totalRounds);
      setRoundNumber(roundNumber);
      setDancerSlot(dancerSlot);
      setTimerSeconds(timerSeconds ?? 0);
      setMusica(musica || '');
      setConfirmedJudgeIds([]);
      startTimer(timerSeconds);

      fetch(getApiUrl(`/api/battles/${battleId}`))
        .then(res => res.json())
        .then(data => setActiveBattle(data));
    });

    // Sync judge confirmation status from backend
    socket.on('judge_confirmation_status', ({ battleId, confirmedJudgeIds: ids, totalJudges: total }) => {
      if (ids && Array.isArray(ids)) {
        setConfirmedJudgeIds(ids);
      }
      if (total > 0) setTotalJudges(total);
    });

    socket.on('judge_confirmed', ({ juradoId, jurado_id, judgeId, confirmedJudgeIds: ids, totalJudges: total }) => {
      if (ids && Array.isArray(ids)) {
        setConfirmedJudgeIds(ids);
      } else {
        const id = juradoId || jurado_id || judgeId;
        if (id) {
          setConfirmedJudgeIds(prev => prev.some(existing => String(existing) === String(id)) ? prev : [...prev, id]);
        }
      }
      if (total > 0) setTotalJudges(total);
    });

    socket.on('advance_blocked', ({ message, pendingCount }) => {
      if (showAlert) showAlert('VOTAÇÃO PENDENTE', message || `Faltam ${pendingCount} jurado(s) confirmar.`);
    });

    // Sync telao view changes
    socket.on('telao_view_changed', ({ viewMode, activeBattleId }) => {
      if (viewMode === 'battle' && activeBattleId) {
        fetch(getApiUrl(`/api/battles/${activeBattleId}`))
          .then(res => res.json())
          .then(data => setActiveBattle(data));
      } else if (viewMode !== 'battle') {
        setActiveBattle(null);
        setIsRoundActive(false);
      }
    });

    socket.on('participant_updated', () => fetchDetails());

    return () => {
      socket.off('round_started');
      socket.off('pause_toggled');
      socket.off('entry_advanced');
      socket.off('judge_confirmed');
      socket.off('telao_view_changed');
      socket.off('participant_updated');
      socket.off('round_notification');
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [socket, championshipId, token]);

  // Auto-dismiss notification banner
  useEffect(() => {
    if (!roundNotification) return;
    const timer = setTimeout(() => setRoundNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [roundNotification]);

  // Handle Start Round (Matching Photo)
  const handleStartRound = async () => {
    const targetId = selectedBattleId || activeBattle?.id;
    if (!targetId) {
      showAlert('SELEÇÃO', 'Selecione uma batalha na Lista de Chamada abaixo para iniciar.');
      return;
    }

    try {
      const res = await fetch(getApiUrl(`/api/battles/${targetId}/status`), {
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

      const judgeCount = camp?.participantes?.filter(p => p.role === 'judge' || p.role === 'jurado').length || 0;
      setTotalJudges(judgeCount);
      setConfirmedJudgeIds([]);

      const sec = indefiniteTimer ? 0 : parseInt(timerConfig);
      const rds = parseInt(roundsConfig) || 1;

      if (socket) {
        socket.emit('start_battle_round', {
          championshipId,
          battleId: parseInt(targetId),
          roundNumber: 1,
          totalRounds: rds,
          timerSeconds: sec,
          musica,
          totalJudges: judgeCount
        });

        socket.emit('change_telao_view', {
          championshipId,
          viewMode: 'battle',
          activeBattleId: parseInt(targetId)
        });
      }

      setEntryIndex(0);
      setTotalEntries(rds * 2);
      setTotalRounds(rds);
      setRoundNumber(1);
      setDancerSlot(0);
      setTimerSeconds(sec);
      setIsRoundActive(true);
      setPaused(false);
      startTimer(sec);
      fetchDetails();
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao iniciar batalha.');
    }
  };

  // Handle Toggle Pause (Matching Photo)
  const handleTogglePause = () => {
    if (!socket) return;
    const newPaused = !paused;
    setPaused(newPaused);
    socket.emit('toggle_pause', {
      championshipId,
      paused: newPaused
    });
  };

  // Handle Next Entry
  const handleNextEntry = () => {
    if (!socket || !activeBattle) return;
    const nextIndex = entryIndex + 1;
    if (nextIndex >= totalEntries) return;

    socket.emit('next_entry', {
      championshipId,
      battleId: activeBattle.id,
      entryIndex: nextIndex,
      totalRounds: parseInt(totalRounds) || 1,
      totalEntries,
      timerSeconds: indefiniteTimer ? 0 : parseInt(timerConfig),
      musica,
      forceAdvance: false
    });
  };

  // Handle Force Advance
  const handleForceAdvance = async () => {
    if (!socket || !activeBattle) return;
    const nextIndex = entryIndex + 1;
    if (nextIndex >= totalEntries) return;

    const confirmed = await showConfirm('FORÇAR AVANÇO', 'Nem todos os jurados confirmaram suas notas. Deseja forçar o avanço da entrada mesmo assim?');
    if (!confirmed) return;

    socket.emit('next_entry', {
      championshipId,
      battleId: activeBattle.id,
      entryIndex: nextIndex,
      totalRounds: parseInt(totalRounds) || 1,
      totalEntries,
      timerSeconds: indefiniteTimer ? 0 : parseInt(timerConfig),
      musica,
      forceAdvance: true
    });
  };

  // Handle Finish Battle
  const handleFinishBattle = async (battleIdToFinish) => {
    const targetId = battleIdToFinish || activeBattle?.id || selectedBattleId;
    if (!targetId) return;

    const confirmed = await showConfirm('ENCERRAR BATALHA', 'Deseja encerrar oficialmente esta batalha? O vencedor será computado e avançado no chaveamento.');
    if (!confirmed) return;

    try {
      const res = await fetch(getApiUrl(`/api/battles/${targetId}/status`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'encerrada' })
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Batalha encerrada com sucesso!');
        setActiveBattle(null);
        setIsRoundActive(false);
        if (socket) {
          socket.emit('change_telao_view', {
            championshipId,
            viewMode: 'brackets',
            activeBattleId: parseInt(targetId)
          });
        }
        fetchDetails();
      } else {
        showAlert('ERRO', 'Erro ao encerrar batalha.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao encerrar batalha.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'var(--font-mono)' }}>
        CARREGANDO TELA DO MC...
      </div>
    );
  }

  const colorA = camp?.cor_lado_a || '#ffb300';
  const colorB = camp?.cor_lado_b || '#3b82f6';
  const dancer1 = activeBattle?.competidores?.[0];
  const dancer2 = activeBattle?.competidores?.[1];
  const currentDancer = activeBattle?.competidores?.[dancerSlot];

  return (
    <div style={{ padding: '1.5rem', maxWidth: '640px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Round Notification Banner */}
      {roundNotification && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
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
      <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
          <Mic size={14} /> Canal de Apresentação MC
        </span>
        <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', marginTop: '0.25rem' }}>
          Apresentador: {user?.nome}
        </h2>
      </div>

      {/* ─── CONTROLE DO MC (CRONÔMETRO) - EXATAMENTE IGUAL À FOTO ─── */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '0.03em' }}>
          <Music size={18} /> 🎤 CONTROLE DO MC (CRONÔMETRO)
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {/* Row 1: N DE ROUNDS & TEMPO/ENTRADA (SEG) */}
          <div className="grid grid-cols-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold' }}>
                Nº DE ROUNDS
              </label>
              <input
                type="number"
                min="1"
                max="10"
                className="form-input"
                value={roundsConfig}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  setRoundsConfig(val);
                  setTotalRounds(val);
                  setTotalEntries(val * 2);
                }}
                style={{ padding: '0.6rem', fontSize: '1rem', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold' }}>
                TEMPO/ENTRADA (SEG)
              </label>
              <input
                type="number"
                min="5"
                max="300"
                className="form-input"
                disabled={indefiniteTimer}
                value={timerConfig}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 30;
                  setTimerConfig(val);
                  setTimerSeconds(val);
                }}
                style={{ padding: '0.6rem', fontSize: '1rem', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}
              />
            </div>
          </div>

          {/* Checkbox: Tempo indefinido */}
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
            <input
              type="checkbox"
              id="indefinite-timer-mc"
              checked={indefiniteTimer}
              onChange={(e) => setIndefiniteTimer(e.target.checked)}
              style={{ width: '16px', height: '16px', cursor: 'pointer' }}
            />
            <label htmlFor="indefinite-timer-mc" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              Tempo indefinido (MC controla a passagem)
            </label>
          </div>

          {/* Summary Box */}
          <div style={{ padding: '0.6rem 0.85rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)', border: '1px solid var(--border-light)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>{roundsConfig} round{roundsConfig > 1 ? 's' : ''}</strong> = <strong style={{ color: 'var(--color-primary)' }}>{roundsConfig * 2} entradas</strong> totais
            {indefiniteTimer ? ' · Sem timer — MC avança manualmente' : ` · ${timerConfig}s por entrada`}
          </div>

          {/* Input Faixa de Música */}
          <div className="form-group">
            <label className="form-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>FAIXA DE MÚSICA</label>
            <input
              type="text"
              className="form-input"
              value={musica}
              onChange={(e) => setMusica(e.target.value)}
              placeholder="Nome da música..."
              style={{ padding: '0.6rem', fontSize: '0.9rem' }}
            />
          </div>
        </div>

        {/* Buttons Row 1: Iniciar Round & Pausar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              onClick={handleStartRound}
              className="btn"
              style={{
                flex: 1,
                padding: '0.7rem',
                fontSize: '0.9rem',
                fontWeight: 'bold',
                display: 'flex',
                gap: '6px',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#ffffff',
                color: '#000000',
                borderRadius: '6px',
                border: '1px solid #ffffff'
              }}
            >
              <Play size={16} /> Iniciar Round
            </button>

            <button
              onClick={handleTogglePause}
              className="btn"
              style={{
                flex: 1,
                padding: '0.7rem',
                fontSize: '0.9rem',
                fontWeight: 'bold',
                display: 'flex',
                gap: '6px',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: paused ? 'var(--color-success)' : '#1f0d0d',
                borderColor: paused ? 'var(--color-success)' : 'var(--color-danger)',
                color: paused ? '#ffffff' : 'var(--color-danger)',
                borderRadius: '6px',
                border: '1px solid'
              }}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
              {paused ? 'Retomar' : 'Pausar'}
            </button>
          </div>

          {/* Button Row 2: Avançar Entrada */}
          <button
            onClick={handleNextEntry}
            disabled={!isRoundActive || entryIndex >= totalEntries - 1 || (totalJudges > 0 && confirmedJudgeIds.length < totalJudges)}
            className="btn"
            style={{
              width: '100%',
              padding: '0.7rem',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              display: 'flex',
              gap: '6px',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: (!isRoundActive || entryIndex >= totalEntries - 1 || (totalJudges > 0 && confirmedJudgeIds.length < totalJudges)) ? 0.4 : 1,
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--color-primary)',
              borderRadius: '6px',
              border: '1px solid var(--border-medium)'
            }}
          >
            <SkipForward size={16} /> Avançar Entrada {isRoundActive ? `(${entryIndex + 1}/${totalEntries})` : '(0/0)'}
          </button>

          {/* Status Box: Jurados Confirmation (Matching Photo Green Container) */}
          {totalJudges > 0 && (
            <div style={{
              padding: '0.85rem',
              backgroundColor: confirmedJudgeIds.length >= totalJudges ? 'rgba(52, 199, 89, 0.12)' : 'rgba(255, 149, 0, 0.12)',
              border: `2px solid ${confirmedJudgeIds.length >= totalJudges ? 'var(--color-success)' : 'var(--color-primary)'}`,
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
              marginTop: '0.25rem',
              transition: 'all 0.3s ease'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', fontWeight: '900', textTransform: 'uppercase', color: confirmedJudgeIds.length >= totalJudges ? 'var(--color-success)' : 'var(--color-primary)', letterSpacing: '0.05em' }}>
                  {confirmedJudgeIds.length >= totalJudges ? '✅ TODOS OS JURADOS CONFIRMARAM' : `⏳ AGUARDANDO JURADOS (${confirmedJudgeIds.length}/${totalJudges})`}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {camp?.participantes?.filter(p => p.role === 'judge' || p.role === 'jurado').map(judge => {
                  const isConfirmed = confirmedJudgeIds.some(id => String(id) === String(judge.usuario_id));
                  return (
                    <span key={judge.usuario_id} style={{
                      fontSize: '0.75rem',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontWeight: '800',
                      backgroundColor: isConfirmed ? 'var(--color-success)' : 'var(--bg-secondary)',
                      color: isConfirmed ? '#000000' : 'var(--text-secondary)',
                      border: `1px solid ${isConfirmed ? 'var(--color-success)' : 'var(--border-light)'}`,
                      transition: 'all 0.3s ease'
                    }}>
                      {isConfirmed ? '✓' : '⏳'} {judge.nome_artistico || judge.detalhesUsuario?.nome || `jurado${judge.usuario_id}`}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Force Advance button (Emergency) */}
          {isRoundActive && totalJudges > 0 && confirmedJudgeIds.length < totalJudges && entryIndex < totalEntries - 1 && (
            <button
              onClick={handleForceAdvance}
              className="btn"
              style={{
                width: '100%',
                padding: '0.5rem',
                fontSize: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                backgroundColor: 'rgba(255, 149, 0, 0.1)',
                color: 'var(--color-primary)',
                border: '1px solid var(--color-primary)'
              }}
            >
              <AlertTriangle size={14} /> Forçar Avanço (Emergência)
            </button>
          )}

          {/* Encerrar Batalha (Red Button - Matching Photo) */}
          <button
            onClick={() => handleFinishBattle()}
            className="btn"
            style={{
              width: '100%',
              padding: '0.75rem',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              backgroundColor: '#1f0d0d',
              borderColor: 'var(--color-danger)',
              color: 'var(--color-danger)',
              borderRadius: '6px',
              border: '1px solid var(--color-danger)',
              marginTop: '0.25rem'
            }}
          >
            <Check size={16} /> Encerrar Batalha
          </button>
        </div>
      </div>

      {/* Active Battle Spotlight (When Fighting) */}
      {activeBattle && (
        <div className="card" style={{
          border: `2px solid ${dancerSlot === 0 ? colorA : colorB}`,
          padding: '1.25rem',
          textAlign: 'center',
          background: `linear-gradient(135deg, ${dancerSlot === 0 ? colorA + '20' : colorB + '20'}, var(--bg-secondary))`,
          transition: 'all 0.4s ease'
        }}>
          <span style={{
            display: 'inline-block',
            fontSize: '0.7rem',
            fontFamily: 'var(--font-mono)',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            color: dancerSlot === 0 ? colorA : colorB,
            backgroundColor: dancerSlot === 0 ? colorA + '26' : colorB + '26',
            padding: '3px 10px',
            borderRadius: '20px',
            marginBottom: '0.5rem'
          }}>
            🎤 VEZ DO DANÇARINO {dancerSlot + 1}
          </span>

          {currentDancer?.dançarino?.foto_url ? (
            <img
              src={getImgUrl(currentDancer.dançarino.foto_url)}
              alt=""
              style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 0.5rem', display: 'block', border: `3px solid ${dancerSlot === 0 ? colorA : colorB}` }}
            />
          ) : (
            <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'var(--border-medium)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 0.5rem', border: `3px solid ${dancerSlot === 0 ? colorA : colorB}` }}>
              <User size={30} style={{ color: 'var(--text-secondary)' }} />
            </div>
          )}

          <h2 style={{ fontSize: '1.5rem', fontWeight: '900', margin: '0 0 0.25rem' }}>
            {currentDancer?.dançarino?.nome || `Dançarino ${dancerSlot + 1}`}
          </h2>

          {/* Timer display */}
          {timerSeconds > 0 ? (
            <div style={{
              marginTop: '0.5rem',
              fontSize: '3rem',
              fontWeight: '900',
              fontFamily: 'var(--font-mono)',
              color: timer <= 5 && timer > 0 ? 'var(--color-danger)' : timer === 0 ? 'var(--color-success)' : 'var(--text-primary)'
            }}>
              {timer}s
            </div>
          ) : (
            <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              <Clock size={16} /> Sem limite de tempo
            </div>
          )}
        </div>
      )}

      {/* Schedule List / Lista de Chamada */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <List size={16} /> LISTA DE CHAMADA (SELECIONAR BATALHA)
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {allBattles.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Nenhuma batalha gerada ainda.</p>
          ) : (
            allBattles.map((b) => {
              const isSelected = selectedBattleId === b.id || (activeBattle && activeBattle.id === b.id);
              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedBattleId(b.id)}
                  style={{
                    padding: '0.6rem 0.9rem',
                    border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--border-light)'}`,
                    borderRadius: '8px',
                    backgroundColor: isSelected ? 'rgba(255,179,0,0.08)' : 'var(--bg-secondary)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{
                      fontSize: '0.65rem',
                      textTransform: 'uppercase',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backgroundColor: b.fase === 'eliminatoria' ? 'var(--color-primary)' : 'var(--color-success)',
                      color: '#fff',
                      fontWeight: 'bold'
                    }}>
                      {b.fase === 'eliminatoria' ? 'Elim' : 'Chave'}
                    </span>
                    <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                      Batalha #{b.id} {b.bracket_slot ? `(Slot ${b.bracket_slot})` : ''}
                    </span>
                  </div>

                  <span style={{
                    fontSize: '0.7rem',
                    fontFamily: 'var(--font-mono)',
                    color: b.status === 'ativa' ? 'var(--color-primary)' : b.status === 'encerrada' ? 'var(--color-success)' : 'var(--text-muted)',
                    textTransform: 'uppercase',
                    fontWeight: 'bold'
                  }}>
                    {b.status === 'ativa' ? '● AO VIVO' : b.status === 'encerrada' ? '✓ FIM' : '○ PENDENTE'}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Animation styles */}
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
