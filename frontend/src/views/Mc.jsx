import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Play, List, Music, User, Mic, SkipForward, ChevronRight, CheckCircle2, Clock, Zap } from 'lucide-react';

export default function Mc({ championshipId }) {
  const { token, user } = useAuth();
  const socket = useSocket();

  const [activeBattle, setActiveBattle] = useState(null);
  const [allBattles, setAllBattles] = useState([]);
  const [camp, setCamp] = useState(null);
  const [loading, setLoading] = useState(true);

  // Entry tracking state
  const [entryIndex, setEntryIndex] = useState(0);       // Which entry we're on (0-based)
  const [totalEntries, setTotalEntries] = useState(2);   // Total entries = rounds * 2
  const [totalRounds, setTotalRounds] = useState(1);
  const [roundNumber, setRoundNumber] = useState(1);
  const [dancerSlot, setDancerSlot] = useState(0);       // 0 = dancer1, 1 = dancer2
  const [musica, setMusica] = useState('');

  // Round notification banner
  const [roundNotification, setRoundNotification] = useState(null);

  // Timer state
  const [timerSeconds, setTimerSeconds] = useState(0);  // 0 = indefinite
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);

  const fetchDetails = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCamp(data);
        setAllBattles(data.batalhas || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = (seconds) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!seconds || seconds <= 0) { setTimer(0); return; } // indefinite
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
    socket.emit('join_championship', championshipId);

    // Pre-round notification
    socket.on('round_notification', ({ battleId, roundNumber, dancer1Name, dancer2Name }) => {
      setRoundNotification({ battleId, roundNumber, dancer1Name, dancer2Name });
    });

    socket.on('round_started', ({ battleId, roundNumber, totalRounds, totalEntries, entryIndex, dancerSlot, timerSeconds, musica }) => {
      setRoundNotification(null); // Clear notification when round starts
      setEntryIndex(entryIndex ?? 0);
      setTotalEntries(totalEntries ?? 2);
      setTotalRounds(totalRounds ?? 1);
      setRoundNumber(roundNumber ?? 1);
      setDancerSlot(dancerSlot ?? 0);
      setTimerSeconds(timerSeconds ?? 0);
      setMusica(musica || '');
      startTimer(timerSeconds);

      fetch(`http://localhost:5000/api/battles/${battleId}`)
        .then(res => res.json())
        .then(data => setActiveBattle(data));
    });

    socket.on('entry_advanced', ({ battleId, roundNumber, totalRounds, entryIndex, totalEntries, dancerSlot, timerSeconds, musica }) => {
      setEntryIndex(entryIndex);
      setTotalEntries(totalEntries);
      setTotalRounds(totalRounds);
      setRoundNumber(roundNumber);
      setDancerSlot(dancerSlot);
      setTimerSeconds(timerSeconds ?? 0);
      setMusica(musica || '');
      startTimer(timerSeconds);

      fetch(`http://localhost:5000/api/battles/${battleId}`)
        .then(res => res.json())
        .then(data => setActiveBattle(data));
    });

    socket.on('telao_view_changed', ({ viewMode, activeBattleId }) => {
      if (viewMode === 'battle' && activeBattleId) {
        fetch(`http://localhost:5000/api/battles/${activeBattleId}`)
          .then(res => res.json())
          .then(data => setActiveBattle(data));
      } else if (viewMode !== 'battle') {
        setActiveBattle(null);
      }
    });

    socket.on('participant_updated', () => fetchDetails());

    return () => {
      socket.off('round_started');
      socket.off('entry_advanced');
      socket.off('telao_view_changed');
      socket.off('participant_updated');
      socket.off('round_notification');
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [socket, championshipId, token]);

  // Auto-dismiss notification after 5 seconds
  useEffect(() => {
    if (!roundNotification) return;
    const timer = setTimeout(() => setRoundNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [roundNotification]);

  const handleNextEntry = () => {
    if (!socket || !activeBattle) return;
    const nextIndex = entryIndex + 1;
    if (nextIndex >= totalEntries) return; // already at last entry

    socket.emit('next_entry', {
      championshipId,
      battleId: activeBattle.id,
      entryIndex: nextIndex,
      totalRounds,
      totalEntries,
      timerSeconds,
      musica
    });
  };

  const isLastEntry = entryIndex >= totalEntries - 1;
  const currentDancer = activeBattle?.competidores?.[dancerSlot];
  const dancer1 = activeBattle?.competidores?.[0];
  const dancer2 = activeBattle?.competidores?.[1];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'var(--font-mono)' }}>
        CARREGANDO TELA DO MC...
      </div>
    );
  }

  const colorA = camp?.cor_lado_a || '#ff9500';
  const colorB = camp?.cor_lado_b || '#007aff';

  return (
    <div style={{ padding: '1.5rem', maxWidth: '640px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Round Notification Banner */}
      {roundNotification && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          padding: '1rem 1.5rem',
          background: 'linear-gradient(135deg, #ff9500, #ff6b00)',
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

      {activeBattle ? (
        <>
          {/* Progress bar */}
          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                Entrada {entryIndex + 1} de {totalEntries}
              </span>
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#ffb300', fontWeight: 'bold' }}>
                Round {roundNumber}/{totalRounds}
              </span>
            </div>

            {/* Progress bar visual */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '0.75rem' }}>
              {Array.from({ length: totalEntries }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: '8px',
                    borderRadius: '4px',
                    backgroundColor: i < entryIndex ? '#34c759' : i === entryIndex ? '#ffb300' : 'var(--border-medium)',
                    transition: 'background-color 0.3s ease'
                  }}
                />
              ))}
            </div>

            {/* Round labels */}
            <div style={{ display: 'flex', gap: '4px' }}>
              {Array.from({ length: totalRounds }).map((_, r) => (
                <div key={r} style={{ flex: 2, textAlign: 'center', fontSize: '0.65rem', color: r + 1 === roundNumber ? '#ffb300' : 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                  R{r + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Active dancer spotlight */}
          <div className="card" style={{
            border: `2px solid ${dancerSlot === 0 ? colorA : colorB}`,
            padding: '1.5rem',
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
              marginBottom: '0.75rem'
            }}>
              🎤 VEZ DO DANÇARINO {dancerSlot + 1}
            </span>

            {currentDancer?.dançarino?.foto_url ? (
              <img
                src={currentDancer.dançarino.foto_url}
                alt=""
                style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 0.75rem', display: 'block', border: `3px solid ${dancerSlot === 0 ? colorA : colorB}` }}
              />
            ) : (
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--border-medium)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 0.75rem', border: `3px solid ${dancerSlot === 0 ? colorA : colorB}` }}>
                <User size={32} style={{ color: 'var(--text-secondary)' }} />
              </div>
            )}

            <h2 style={{ fontSize: '1.75rem', fontWeight: '900', margin: '0 0 0.25rem' }}>
              {currentDancer?.dançarino?.nome || `Dançarino ${dancerSlot + 1}`}
            </h2>

            {musica && (
              <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                <Music size={13} /> {musica}
              </p>
            )}

            {/* Timer display */}
            {timerSeconds > 0 ? (
              <div style={{
                marginTop: '1rem',
                fontSize: '3.5rem',
                fontWeight: '900',
                fontFamily: 'var(--font-mono)',
                color: timer <= 5 && timer > 0 ? '#ff3b30' : timer === 0 ? '#34c759' : 'var(--text-primary)',
                transition: 'color 0.3s ease'
              }}>
                {timer}s
              </div>
            ) : (
              <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <Clock size={16} /> Sem limite de tempo
              </div>
            )}
          </div>

          {/* Dancers summary row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {[dancer1, dancer2].map((d, i) => (
              <div key={i} className="card" style={{
                padding: '0.75rem',
                flex: 1,
                border: `1px solid ${dancerSlot === i ? (i === 0 ? colorA : colorB) : 'var(--border-light)'}`,
                borderRadius: '8px',
                padding: '0.75rem',
                backgroundColor: 'var(--bg-secondary)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: i === 0 ? colorA : colorB, marginBottom: '0.25rem' }}>
                  Dançarino {i + 1}
                </div>
                <strong style={{ fontSize: '0.9rem' }}>{d?.dançarino?.nome || '—'}</strong>
              </div>
            ))}
          </div>

          {/* MC Action buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {!isLastEntry ? (
              <button
                onClick={handleNextEntry}
                className="btn btn-primary"
                style={{
                  padding: '1rem 1.5rem',
                  fontSize: '1rem',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  letterSpacing: '0.03em'
                }}
              >
                <ChevronRight size={20} />
                PRÓXIMA ENTRADA
                <span style={{ fontSize: '0.75rem', opacity: 0.75, fontWeight: '400' }}>
                  ({dancerSlot === 0 ? `→ Dançarino 2` : `→ Round ${roundNumber + 1}`})
                </span>
              </button>
            ) : (
              <div style={{
                padding: '1rem',
                backgroundColor: 'rgba(52, 199, 89, 0.1)',
                border: '1px solid #34c759',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                color: '#34c759',
                fontWeight: '700',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem'
              }}>
                <CheckCircle2 size={18} /> ÚLTIMA ENTRADA — USE ENCERRAR BATALHA NO PAINEL
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-secondary)' }}>
          <Mic size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <p>Nenhuma batalha ativa no telão.</p>
          <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Aguardando o DJ iniciar uma batalha...</p>
        </div>
      )}

      {/* Schedule list */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <List size={16} /> LISTA DE CHAMADA
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {allBattles.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Nenhuma batalha gerada ainda.</p>
          ) : (
            allBattles.map((b) => (
              <div key={b.id} style={{
                padding: '0.6rem 0.9rem',
                border: `1px solid ${b.id === activeBattle?.id ? '#ffb300' : 'var(--border-light)'}`,
                borderRadius: '6px',
                backgroundColor: b.id === activeBattle?.id ? 'rgba(255,179,0,0.06)' : 'var(--bg-secondary)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.2s ease'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    fontSize: '0.65rem',
                    textTransform: 'uppercase',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: b.fase === 'eliminatoria' ? '#ff9500' : '#34c759',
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
                  color: b.status === 'ativa' ? '#ffb300' : b.status === 'encerrada' ? '#34c759' : 'var(--text-muted)',
                  textTransform: 'uppercase',
                  fontWeight: 'bold'
                }}>
                  {b.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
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
