import React, { useEffect, useState, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Trophy, Music, Award, User, Shield, CheckCircle2, Video, VideoOff } from 'lucide-react';
import QRCode from 'qrcode';
import SponsorHeaderSlider from '../components/SponsorHeaderSlider';
import { getApiBaseUrl, getRegistrationUrl } from '../utils/apiConfig';
import { getImgUrl } from '../utils/imageUrl';

function LocalQRCode({ value, size = 130, style }) {
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    QRCode.toDataURL(value, { width: size, margin: 1 }, (err, url) => {
      if (!err) {
        setQrUrl(url);
      } else {
        console.error(err);
      }
    });
  }, [value, size]);

  if (!qrUrl) {
    return <div style={{ width: size, height: size, backgroundColor: '#fff', borderRadius: '4px', ...style }} />;
  }

  return (
    <img
      src={qrUrl}
      alt="QR Code"
      style={{ width: size, height: size, backgroundColor: '#fff', padding: '4px', borderRadius: '4px', ...style }}
    />
  );
}

export default function Telao({ championshipId }) {
  const socket = useSocket();
  const { token } = useAuth();

  const [viewMode, setViewMode] = useState('brackets');
  const [paused, setPaused] = useState(false);
  const [activeBattle, setActiveBattle] = useState(null);
  const [bracketPage, setBracketPage] = useState(1);
  const [championData, setChampionData] = useState(null);
  const [smokeState, setSmokeState] = useState(null);
  const [smokeGlobalTimer, setSmokeGlobalTimer] = useState(0);

  // Background stream toggle (independent of viewMode)
  const [bgStreamEnabled, setBgStreamEnabled] = useState(false);
  const [bgStream, setBgStream] = useState(null);
  const [bgStreamError, setBgStreamError] = useState(null);
  const bgVideoRef = useRef(null);
  const [camp, setCamp] = useState(null);

  // Avatar Display Config State
  const [avatarSize, setAvatarSize] = useState(() => Number(localStorage.getItem('telaoAvatarSize')) || 120);
  const [avatarShape, setAvatarShape] = useState(() => localStorage.getItem('telaoAvatarShape') || 'round');
  const [avatarBorder, setAvatarBorder] = useState(() => {
    const val = localStorage.getItem('telaoAvatarBorder');
    return val !== null ? val === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('telaoAvatarSize', avatarSize);
    localStorage.setItem('telaoAvatarShape', avatarShape);
    localStorage.setItem('telaoAvatarBorder', avatarBorder);
  }, [avatarSize, avatarShape, avatarBorder]);
  
  // Round & Entry state
  const [timer, setTimer] = useState(0);
  const [roundNumber, setRoundNumber] = useState(1);
  const [totalRounds, setTotalRounds] = useState(1);
  const [musica, setMusica] = useState('');
  const [entryIndex, setEntryIndex] = useState(0);
  const [totalEntries, setTotalEntries] = useState(2);
  const [dancerSlot, setDancerSlot] = useState(0); // 0 = dancer1 performing, 1 = dancer2
  
  // Real-time live votes dictionary keyed by judge_id -> score info
  const [liveVotes, setLiveVotes] = useState({});
  const timerIntervalRef = useRef(null);

  // Live camera state
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const cameraVideoRef = useRef(null);

  // Standings state (for scoreboard mode)
  const [scoreboardData, setScoreboardData] = useState([]);
  
  // 7 to Smoke champion state
  const [smokeChampionId, setSmokeChampionId] = useState(null);
  const [activeDancerId, setActiveDancerId] = useState(null);

  // Sponsors Carousel State
  const [sponsorIndex, setSponsorIndex] = useState(0);

  const fetchChampionship = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCamp(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchScoreboard = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/eliminatory-scoreboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setScoreboardData(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Online participants tracking
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  useEffect(() => {
    fetchChampionship();

    if (!socket || !championshipId) return;

    socket.emit('join_championship', championshipId);

    socket.on('online_participants_updated', (data) => {
      if (data && String(data.championshipId) === String(championshipId)) {
        setOnlineUserIds((data.onlineUserIds || []).map(String));
      }
    });

    // Champion crowned event
    socket.on('champion_crowned', ({ champion, runnerUp }) => {
      setChampionData({ champion, runnerUp });
      setViewMode('champion');
    });

    socket.on('smoke_state_updated', ({ battleId, detalhes }) => {
      setSmokeState(detalhes);
      setViewMode('battle');
    });

    socket.on('smoke_global_timer_started', ({ durationMinutes, startTime }) => {
      const msDuration = durationMinutes * 60 * 1000;
      const end = startTime + msDuration;
      
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      
      timerIntervalRef.current = setInterval(() => {
        const now = Date.now();
        const left = Math.round((end - now) / 1000);
        if (left <= 0) {
          setSmokeGlobalTimer(0);
          clearInterval(timerIntervalRef.current);
        } else {
          setSmokeGlobalTimer(left);
        }
      }, 1000);
    });

    // Round start
    socket.on('round_started', ({ battleId, roundNumber, totalRounds, totalEntries, entryIndex, dancerSlot, timerSeconds, musica }) => {
      setViewMode('battle');
      setRoundNumber(roundNumber ?? 1);
      setTotalRounds(totalRounds ?? 1);
      setTotalEntries(totalEntries ?? 2);
      setEntryIndex(entryIndex ?? 0);
      setDancerSlot(dancerSlot ?? 0);
      setMusica(musica || '');
      setTimer(timerSeconds || 0);
      fetch(`${getApiBaseUrl()}/api/battles/${battleId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          setActiveBattle(data);
          if (data.votos) {
            setLiveVotes(prev => {
              const newVotes = { ...prev };
              data.votos.forEach(v => {
                newVotes[`${v.jurado_id}_${v.round_numero}_${v.dancarino_id}`] = {
                  juradoId: v.jurado_id,
                  roundNumber: v.round_numero,
                  dancarinoId: v.dancarino_id,
                  notaTotal: v.nota_total,
                  juradoNome: v.jurado?.nome || 'Jurado'
                };
              });
              return newVotes;
            });
          }
        });

      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (timerSeconds > 0) {
        timerIntervalRef.current = setInterval(() => {
          setTimer((prev) => {
            if (prev <= 1) { clearInterval(timerIntervalRef.current); return 0; }
            return prev - 1;
          });
        }, 1000);
      }
    });

    // MC advances entry
    socket.on('entry_advanced', ({ battleId, roundNumber, totalRounds, entryIndex, totalEntries, dancerSlot, timerSeconds, musica }) => {
      setRoundNumber(roundNumber ?? 1);
      setTotalRounds(totalRounds ?? 1);
      setEntryIndex(entryIndex ?? 0);
      setTotalEntries(totalEntries ?? 2);
      setDancerSlot(dancerSlot ?? 0);
      setMusica(musica || '');
      setTimer(timerSeconds || 0);

      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (timerSeconds > 0) {
        timerIntervalRef.current = setInterval(() => {
          setTimer((prev) => {
            if (prev <= 1) { clearInterval(timerIntervalRef.current); return 0; }
            return prev - 1;
          });
        }, 1000);
      }

      fetch(`${getApiBaseUrl()}/api/battles/${battleId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          setActiveBattle(data);
          if (data.votos) {
            setLiveVotes(prev => {
              const newVotes = { ...prev };
              data.votos.forEach(v => {
                newVotes[`${v.jurado_id}_${v.round_numero}_${v.dancarino_id}`] = {
                  juradoId: v.jurado_id,
                  roundNumber: v.round_numero,
                  dancarinoId: v.dancarino_id,
                  notaTotal: v.nota_total,
                  juradoNome: v.jurado?.nome || 'Jurado'
                };
              });
              return newVotes;
            });
          }
        });
    });

    // Real-time vote tick
    socket.on('vote_received', (voteData) => {
      setLiveVotes((prev) => ({
        ...prev,
        [`${voteData.juradoId}_${voteData.roundNumber}_${voteData.dancarinoId}`]: voteData
      }));
    });

    // Pause toggle
    socket.on('pause_toggled', ({ paused }) => {
      setPaused(paused);
    });

    // Background stream toggle
    socket.on('bg_stream_toggled', ({ enabled }) => {
      setBgStreamEnabled(enabled);
    });

    // Avatar styling updated
    socket.on('avatar_style_updated', ({ size, shape, border }) => {
      if (size) setAvatarSize(size);
      if (shape) setAvatarShape(shape);
      if (border !== undefined) setAvatarBorder(border);
    });

    // Timer stopped by Presenter (Encerrar Batalha)
    socket.on('timer_stopped', () => {
      setTimer(0);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    });

    socket.on('smoke_champion_crowned', ({ championId }) => {
      setSmokeChampionId(championId);
      setViewMode('champion');
    });

    socket.on('smoke_active_dancer_changed', ({ dancerId }) => {
      setActiveDancerId(dancerId);
    });

    // MC view update
    socket.on('telao_view_changed', ({ viewMode: newMode, activeBattleId }) => {
      setViewMode(newMode);

      // Start or stop camera based on mode
      if (newMode === 'live_camera') {
        setCameraError(null);
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
          .then(stream => {
            setCameraStream(stream);
          })
          .catch(err => {
            console.error('Camera access error:', err);
            setCameraError('Não foi possível acessar a câmera: ' + (err.message || err.name));
          });
      } else {
        // Stop camera stream when leaving live_camera mode
        setCameraStream(prev => {
          if (prev) { prev.getTracks().forEach(t => t.stop()); }
          return null;
        });
        setCameraError(null);
      }

      if (newMode === 'scoreboard') {
        fetchScoreboard();
      }
      if (newMode === 'battle' && activeBattleId) {
        fetch(`${getApiBaseUrl()}/api/battles/${activeBattleId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
          .then(res => res.json())
          .then(data => {
            setActiveBattle(data);
            if (data.votos) {
              setLiveVotes(prev => {
                const newVotes = { ...prev };
                data.votos.forEach(v => {
                  newVotes[`${v.jurado_id}_${v.round_numero}_${v.dancarino_id}`] = {
                    juradoId: v.jurado_id,
                    roundNumber: v.round_numero,
                    dancarinoId: v.dancarino_id,
                    notaTotal: v.nota_total,
                    juradoNome: v.jurado?.nome || 'Jurado'
                  };
                });
                return newVotes;
              });
            }
          });
      }
      fetchChampionship();
    });

    socket.on('participant_updated', () => {
      fetchChampionship();
    });

    // Background stream toggle from Presenter
    socket.on('bg_stream_toggled', ({ enabled }) => {
      if (enabled) {
        setBgStreamError(null);
        setBgStreamEnabled(true);
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
          .then(stream => {
            setBgStream(stream);
          })
          .catch(err => {
            console.error('Background camera access error:', err);
            setBgStreamError('Não foi possível acessar a câmera: ' + (err.message || err.name));
          });
      } else {
        setBgStream(prev => {
          if (prev) { prev.getTracks().forEach(t => t.stop()); }
          return null;
        });
        setBgStreamError(null);
        setBgStreamEnabled(false);
      }
    });

    return () => {
      socket.off('round_started');
      socket.off('vote_received');
      socket.off('pause_toggled');
      socket.off('telao_view_changed');
      socket.off('judge_confirmation_status');
      socket.off('bg_stream_toggled');
      socket.off('smoke_state_updated');
      socket.off('smoke_global_timer_started');
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [socket, championshipId, activeBattle]);

  // Also sync stream to video element when stream arrives after the element is already mounted
  useEffect(() => {
    const el = cameraVideoRef.current;
    if (!el) return;
    if (cameraStream) {
      el.srcObject = cameraStream;
      el.play().catch(() => {});
    } else {
      el.srcObject = null;
    }
  }, [cameraStream]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      setCameraStream(prev => {
        if (prev) { prev.getTracks().forEach(t => t.stop()); }
        return null;
      });
    };
  }, []);

  // Sync bgStream to bgVideoRef
  useEffect(() => {
    const el = bgVideoRef.current;
    if (!el) return;
    if (bgStream) {
      el.srcObject = bgStream;
      el.play().catch(() => {});
    } else {
      el.srcObject = null;
    }
  }, [bgStream]);

  // Cleanup bgStream on unmount
  useEffect(() => {
    return () => {
      setBgStream(prev => {
        if (prev) { prev.getTracks().forEach(t => t.stop()); }
        return null;
      });
    };
  }, []);

  const getGridResults = () => {
    if (!activeBattle || !activeBattle.competidores) return { rounds: [], judges: [], matrix: {}, colorA: '#ffb300', colorB: '#3b82f6' };

    const sideA = activeBattle.competidores[0];
    const sideB = activeBattle.competidores[1];

    if (!sideA || !sideB) return { rounds: [], judges: [], matrix: {}, colorA: '#ffb300', colorB: '#3b82f6' };

    const colorA = camp?.cor_lado_a || '#ffb300';
    const colorB = camp?.cor_lado_b || '#3b82f6';

    // Unique judges list
    const judgeIdsSet = new Set();
    Object.values(liveVotes).forEach(v => {
      if (v.juradoId) judgeIdsSet.add(v.juradoId);
    });

    if (camp?.participantes) {
      camp.participantes.forEach(p => {
        if (p.role === 'judge' || p.role === 'jurado') {
          judgeIdsSet.add(p.usuario_id);
        }
      });
    }

    const judgesList = Array.from(judgeIdsSet);
    const totalRoundsNum = parseInt(activeBattle.total_rounds || totalRounds || 1);

    // Group votes by judge and round
    const judgeRoundScores = {};
    Object.values(liveVotes).forEach(vote => {
      const jId = vote.juradoId;
      const rNum = parseInt(vote.roundNumber || 1);
      if (!judgeRoundScores[jId]) judgeRoundScores[jId] = {};
      if (!judgeRoundScores[jId][rNum]) judgeRoundScores[jId][rNum] = { A: 0, B: 0 };

      if (vote.dancarinoId === sideA.usuario_id) {
        judgeRoundScores[jId][rNum].A += parseFloat(vote.notaTotal || 0);
      } else if (vote.dancarinoId === sideB.usuario_id) {
        judgeRoundScores[jId][rNum].B += parseFloat(vote.notaTotal || 0);
      }
    });

    const roundsList = [];
    for (let r = 1; r <= totalRoundsNum; r++) {
      roundsList.push(r);
    }

    const matrix = {};
    roundsList.forEach(rNum => {
      matrix[rNum] = {};
      judgesList.forEach(jId => {
        const scores = judgeRoundScores[jId]?.[rNum];
        if (!scores || (scores.A === 0 && scores.B === 0)) {
          matrix[rNum][jId] = 'transparent';
        } else if (scores.A > scores.B) {
          matrix[rNum][jId] = colorA;
        } else if (scores.B > scores.A) {
          matrix[rNum][jId] = colorB;
        } else {
          matrix[rNum][jId] = '#888888';
        }
      });
    });

    return {
      sideA,
      sideB,
      colorA,
      colorB,
      rounds: roundsList,
      judges: judgesList,
      matrix
    };
  };

  const getParticipantDetails = (usuarioId) => {
    const p = camp?.participantes?.find(p => p.usuario_id == usuarioId);
    return {
      nomeArtistico: p?.nome_artistico || p?.detalhesUsuario?.nome || 'Dançarino',
      crew: p?.crew_grupo || 'Solo / Sem Crew',
      fotoUrl: p?.detalhesUsuario?.foto_url || ''
    };
  };

  const getBattleBySlot = (slotId) => {
    return camp?.batalhas?.find(b => b.fase === 'chaves' && b.bracket_slot === slotId);
  };

  const renderBracketSlot = (slotId, defaultLabel, isFinal = false) => {
    const battle = getBattleBySlot(slotId);
    const isFinished = battle?.status === 'encerrada';
    const isLive = battle?.status === 'ativa';
    const isPending = !battle || battle?.status === 'pendente';

    const borderColor = isLive ? 'var(--color-primary)' : isFinished ? 'var(--color-success)' : isFinal ? 'var(--color-primary)' : '#2a2a2a';
    const bgColor = isLive ? '#1c1708' : isFinished ? '#0a1f0e' : isFinal ? '#0f0f00' : '#0d0d0d';

    if (!battle) {
      return (
        <div style={{ padding: '0.75rem 1rem', border: `1px dashed #2a2a2a`, borderRadius: '8px', width: '200px', backgroundColor: '#0a0a0a', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: '#444', textTransform: 'uppercase', marginBottom: '0.35rem' }}>{defaultLabel}</div>
          <div style={{ fontSize: '0.75rem', color: '#333', fontStyle: 'italic' }}>A definir</div>
          <div style={{ fontSize: '0.75rem', color: '#333', fontStyle: 'italic', marginTop: '2px' }}>A definir</div>
        </div>
      );
    }

    return (
      <div style={{
        padding: '0.75rem 1rem',
        border: `${isLive ? '2px' : '1px'} solid ${borderColor}`,
        borderRadius: '8px',
        width: '200px',
        backgroundColor: bgColor,
        textAlign: 'left',
        position: 'relative',
        boxShadow: isLive ? `0 0 12px ${borderColor}55` : isFinished ? '0 0 6px var(--color-success)33' : 'none',
        transition: 'all 0.3s ease'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', borderBottom: `1px solid ${borderColor}33`, paddingBottom: '0.3rem' }}>
          <strong style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: isFinal ? 'var(--color-primary)' : '#666', textTransform: 'uppercase' }}>
            {isFinal ? '🏆 FINAL' : defaultLabel}
          </strong>
          <span style={{
            fontSize: '0.65rem',
            color: isLive ? 'var(--color-primary)' : isFinished ? 'var(--color-success)' : '#555',
            textTransform: 'uppercase',
            fontWeight: 'bold',
            letterSpacing: '0.05em'
          }}>
            {isLive ? '● AO VIVO' : isFinished ? '✓ FIM' : '○ AGUARD.'}
          </span>
        </div>

        {/* Competitors */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {battle.competidores && battle.competidores.length > 0 ? (
            battle.competidores.map((c, idx) => {
              const isWinner = isFinished && battle.vencedor_id === c.usuario_id;
              return (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.2rem 0.4rem',
                  borderRadius: '4px',
                  backgroundColor: isWinner ? 'rgba(34,197,94,0.15)' : 'transparent',
                  border: isWinner ? '1px solid var(--color-success)44' : '1px solid transparent'
                }}>
                  {c.dançarino?.foto_url ? (
                    <img src={formatImgUrl(c.dançarino.foto_url)} alt="" style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover', border: isWinner ? '2px solid var(--color-success)' : '1px solid #333' }} />
                  ) : (
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: '#1a1a1a', display: 'flex', justifyContent: 'center', alignItems: 'center', border: isWinner ? '2px solid var(--color-success)' : '1px solid #2a2a2a' }}>
                      <User size={10} style={{ color: '#555' }} />
                    </div>
                  )}
                  <span style={{ fontSize: '0.8rem', fontWeight: isWinner ? '700' : '400', color: isWinner ? 'var(--color-success)' : '#ccc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    {c.dançarino?.nome || 'Dançarino'}
                  </span>
                  {isWinner && <span style={{ fontSize: '0.7rem' }}>🏆</span>}
                </div>
              );
            })
          ) : (
            <>
              <div style={{ fontSize: '0.75rem', color: '#444', fontStyle: 'italic', padding: '0.1rem 0.4rem' }}>A definir</div>
              <div style={{ fontSize: '0.75rem', color: '#444', fontStyle: 'italic', padding: '0.1rem 0.4rem' }}>A definir</div>
            </>
          )}
        </div>
      </div>
    );
  };


  // Auto rotate bracket page if total bracket elements > 8
  useEffect(() => {
    if (viewMode === 'brackets') {
      const bracketSize = parseInt(camp?.tamanho_chaveamento || 8);
      if (bracketSize > 8) {
        const interval = setInterval(() => {
          setBracketPage(prev => (prev === 1 ? 2 : 1));
        }, 8000);
        return () => clearInterval(interval);
      }
    }
  }, [viewMode, camp?.tamanho_chaveamento]);

  const renderDynamicBracket = () => {
    const N = parseInt(camp?.tamanho_chaveamento || 8);

    // Componente de seta conectora entre colunas
    const ColArrow = () => (
      <div style={{ display: 'flex', alignItems: 'center', color: '#333', fontSize: '1.2rem', padding: '0 0.3rem' }}>→</div>
    );

    // ─── N = 4: Semi + Final ──────────────────────────────────
    if (N <= 4) {
      // slots: 1,2 (semi) → 3 (final)
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', minHeight: '350px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h4 style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>SEMI-FINAL</h4>
            {renderBracketSlot(1, 'Batalha #1')}
            {renderBracketSlot(2, 'Batalha #2')}
          </div>
          <ColArrow />
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1rem' }}>
            <h4 style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--color-primary)', textAlign: 'center', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>🏆 FINAL</h4>
            {renderBracketSlot(3, 'FINAL', true)}
          </div>
        </div>
      );
    }

    // ─── N = 8: Quartas + Semi + Final ───────────────────────
    // slots 1-4 (quartas), 5-6 (semi), 7 (final)
    if (N <= 8) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.2rem', flexWrap: 'wrap', minHeight: '400px' }}>
          {/* Quartas */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h4 style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>QUARTAS DE FINAL</h4>
            {renderBracketSlot(1, '#1')}
            {renderBracketSlot(2, '#2')}
            {renderBracketSlot(3, '#3')}
            {renderBracketSlot(4, '#4')}
          </div>
          <ColArrow />
          {/* Semi */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', justifyContent: 'center' }}>
            <h4 style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>SEMI-FINAL</h4>
            {renderBracketSlot(5, '#5')}
            {renderBracketSlot(6, '#6')}
          </div>
          <ColArrow />
          {/* Final */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h4 style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--color-primary)', textAlign: 'center', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>🏆 FINAL</h4>
            {renderBracketSlot(7, 'FINAL', true)}
          </div>
        </div>
      );
    }

    // ─── N = 16: Oitavas + Quartas + Semi + Final (paginado) ─
    // slots 1-8 (oitavas), 9-12 (quartas), 13-14 (semi), 15 (final)
    if (N <= 16) {
      const page1Slots = [1, 2, 3, 4];
      const page2Slots = [5, 6, 7, 8];
      const page1Quartas = [9, 10];
      const page2Quartas = [11, 12];
      const page1Semi = [13];
      const page2Semi = [14];
      const currentOitavas = bracketPage === 1 ? page1Slots : page2Slots;
      const currentQuartas = bracketPage === 1 ? page1Quartas : page2Quartas;
      const currentSemi = bracketPage === 1 ? page1Semi : page2Semi;

      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          {/* Controles de página */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', alignItems: 'center' }}>
            {[1, 2].map(p => (
              <button key={p} onClick={() => setBracketPage(p)} style={{ backgroundColor: bracketPage === p ? 'var(--color-primary)' : '#1a1a1a', color: bracketPage === p ? '#000' : '#aaa', padding: '0.35rem 1rem', fontSize: '0.8rem', fontWeight: 'bold', borderRadius: '20px', border: '1px solid var(--color-primary)', cursor: 'pointer' }}>
                Página {p} {p === 1 ? '(Batalhas 1-4)' : '(Batalhas 5-8)'}
              </button>
            ))}
            <span style={{ fontSize: '0.7rem', color: '#444' }}>🔄 auto 8s</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Oitavas */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h4 style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', textTransform: 'uppercase' }}>OITAVAS {bracketPage === 1 ? '(A)' : '(B)'}</h4>
              {currentOitavas.map(s => <div key={s}>{renderBracketSlot(s, `#${s}`)}</div>)}
            </div>
            <ColArrow />
            {/* Quartas */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', justifyContent: 'center' }}>
              <h4 style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', textTransform: 'uppercase' }}>QUARTAS</h4>
              {currentQuartas.map(s => <div key={s}>{renderBracketSlot(s, `#${s}`)}</div>)}
            </div>
            <ColArrow />
            {/* Semi */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', justifyContent: 'center' }}>
              <h4 style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', textTransform: 'uppercase' }}>SEMI</h4>
              {currentSemi.map(s => <div key={s}>{renderBracketSlot(s, `#${s}`)}</div>)}
            </div>
            <ColArrow />
            {/* Final */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h4 style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--color-primary)', textAlign: 'center', textTransform: 'uppercase' }}>🏆 FINAL</h4>
              {renderBracketSlot(15, 'FINAL', true)}
            </div>
          </div>
        </div>
      );
    }

    // ─── N = 32: R1 + Oitavas + Quartas + Semi + Final (paginado) ─
    // slots 1-16 (R1), 17-24 (oitavas), 25-28 (quartas), 29-30 (semi), 31 (final)
    const page1R1 = [1, 2, 3, 4, 5, 6, 7, 8];
    const page2R1 = [9, 10, 11, 12, 13, 14, 15, 16];
    const page1Oit = [17, 18, 19, 20];
    const page2Oit = [21, 22, 23, 24];
    const page1Qua = [25, 26];
    const page2Qua = [27, 28];
    const page1Semi = [29];
    const page2Semi = [30];

    const curR1 = bracketPage === 1 ? page1R1 : page2R1;
    const curOit = bracketPage === 1 ? page1Oit : page2Oit;
    const curQua = bracketPage === 1 ? page1Qua : page2Qua;
    const curSemi = bracketPage === 1 ? page1Semi : page2Semi;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', alignItems: 'center' }}>
          {[1, 2].map(p => (
            <button key={p} onClick={() => setBracketPage(p)} style={{ backgroundColor: bracketPage === p ? 'var(--color-primary)' : '#1a1a1a', color: bracketPage === p ? '#000' : '#aaa', padding: '0.35rem 1rem', fontSize: '0.8rem', fontWeight: 'bold', borderRadius: '20px', border: '1px solid var(--color-primary)', cursor: 'pointer' }}>
              Página {p} {p === 1 ? '(Bat. 1-8)' : '(Bat. 9-16)'}
            </button>
          ))}
          <span style={{ fontSize: '0.7rem', color: '#444' }}>🔄 auto 8s</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <h4 style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', textTransform: 'uppercase' }}>FASE 32 {bracketPage === 1 ? '(A)' : '(B)'}</h4>
            {curR1.map(s => <div key={s}>{renderBracketSlot(s, `#${s}`)}</div>)}
          </div>
          <ColArrow />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', justifyContent: 'center' }}>
            <h4 style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', textTransform: 'uppercase' }}>OITAVAS</h4>
            {curOit.map(s => <div key={s}>{renderBracketSlot(s, `#${s}`)}</div>)}
          </div>
          <ColArrow />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', justifyContent: 'center' }}>
            <h4 style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', textTransform: 'uppercase' }}>QUARTAS</h4>
            {curQua.map(s => <div key={s}>{renderBracketSlot(s, `#${s}`)}</div>)}
          </div>
          <ColArrow />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', justifyContent: 'center' }}>
            <h4 style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: '#888', textAlign: 'center', textTransform: 'uppercase' }}>SEMI</h4>
            {curSemi.map(s => <div key={s}>{renderBracketSlot(s, `#${s}`)}</div>)}
          </div>
          <ColArrow />
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h4 style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: 'var(--color-primary)', textAlign: 'center', textTransform: 'uppercase' }}>🏆 FINAL</h4>
            {renderBracketSlot(31, 'FINAL', true)}
          </div>
        </div>
      </div>
    );
  };

  const getFinalResults = () => {
    if (championData?.champion) {
      return championData;
    }

    const N = parseInt(camp?.tamanho_chaveamento || 8);
    const finalSlotId = N - 1;
    const finalBattle = camp?.batalhas?.find(b => b.fase === 'chaves' && b.bracket_slot === finalSlotId);

    if (!finalBattle || !finalBattle.competidores || finalBattle.competidores.length === 0) {
      return null;
    }

    const winnerId = finalBattle.vencedor_id;
    const winnerComp = finalBattle.competidores.find(c => c.usuario_id === winnerId) || finalBattle.competidores[0];
    const runnerUpComp = finalBattle.competidores.find(c => c.usuario_id !== winnerId) || finalBattle.competidores[1];

    return {
      champion: winnerComp?.dançarino || null,
      runnerUp: runnerUpComp?.dançarino || null,
      finalBattle
    };
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const render7ToSmokeScreen = () => {
    const kingId = smokeState?.king;
    const challengerId = smokeState?.challenger;
    const kingDetails = kingId ? getParticipantDetails(kingId) : null;
    const challengerDetails = challengerId ? getParticipantDetails(challengerId) : null;
    const kingScore = smokeState?.scores?.[kingId] || 0;
    const challengerScore = smokeState?.scores?.[challengerId] || 0;
    const queueIds = smokeState?.queue || [];
    
    // We only display max 5 in the queue as requested
    const queueDisplayIds = queueIds.slice(1, 6);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '2rem' }}>
        {/* Top: King vs Challenger */}
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', flex: 1 }}>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'var(--color-warning)', fontSize: '2rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '2px', textShadow: '0 0 10px rgba(255, 193, 7, 0.5)' }}>👑 REI</h2>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              {kingDetails?.fotoUrl ? (
                <img src={getImgUrl(kingDetails.fotoUrl)} alt={kingDetails.nomeArtistico} style={{ width: `${avatarSize * 1.5}px`, height: `${avatarSize * 1.5}px`, borderRadius: avatarShape === 'round' ? '50%' : '16px', objectFit: 'cover', border: avatarBorder ? `8px solid ${activeDancerId === kingId ? (camp?.cor_lado_a || '#ffb300') : 'var(--border-medium)'}` : 'none', margin: '1rem auto', boxShadow: activeDancerId === kingId ? `0 0 35px ${camp?.cor_lado_a || '#ffb300'}` : 'none', transition: 'all 0.3s' }} />
              ) : (
                <div style={{ width: `${avatarSize * 1.5}px`, height: `${avatarSize * 1.5}px`, borderRadius: avatarShape === 'round' ? '50%' : '16px', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: avatarBorder ? `8px solid ${activeDancerId === kingId ? (camp?.cor_lado_a || '#ffb300') : 'var(--border-medium)'}` : 'none', margin: '1rem auto', boxShadow: activeDancerId === kingId ? `0 0 35px ${camp?.cor_lado_a || '#ffb300'}` : 'none', transition: 'all 0.3s' }}>
                  <User size={avatarSize * 0.7} style={{ color: 'var(--text-secondary)' }} />
                </div>
              )}
              {activeDancerId === kingId && (
                <span style={{ position: 'absolute', top: 15, right: -15, backgroundColor: camp?.cor_lado_a || '#ffb300', color: '#000', fontSize: '1.2rem', padding: '4px 10px', borderRadius: '12px', fontWeight: '900', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', zIndex: 10 }}>DANÇANDO</span>
              )}
            </div>
            <h3 style={{ fontSize: '2.5rem', fontWeight: '900', textTransform: 'uppercase' }}>{kingDetails?.nomeArtistico || 'Ninguém'}</h3>
            <div style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--color-warning)', textShadow: '2px 2px 0 #000' }}>{kingScore} PTs</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
             <div style={{ fontSize: '4rem', fontWeight: '900', fontStyle: 'italic', color: 'rgba(255,255,255,0.2)' }}>VS</div>
             {smokeGlobalTimer > 0 && (
                <div style={{ fontSize: '6rem', fontWeight: '900', fontFamily: 'var(--font-mono)', color: 'var(--color-danger)', textShadow: '0 0 20px rgba(225,29,72,0.8)' }}>
                  {formatTime(smokeGlobalTimer)}
                </div>
             )}
          </div>

          <div style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'var(--color-primary)', fontSize: '2rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '2px', textShadow: '0 0 10px rgba(37, 99, 235, 0.5)' }}>⚔️ DESAFIANTE</h2>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              {challengerDetails?.fotoUrl ? (
                <img src={getImgUrl(challengerDetails.fotoUrl)} alt={challengerDetails.nomeArtistico} style={{ width: `${avatarSize * 1.5}px`, height: `${avatarSize * 1.5}px`, borderRadius: avatarShape === 'round' ? '50%' : '16px', objectFit: 'cover', border: avatarBorder ? `8px solid ${activeDancerId === challengerId ? (camp?.cor_lado_b || '#3b82f6') : 'var(--border-medium)'}` : 'none', margin: '1rem auto', boxShadow: activeDancerId === challengerId ? `0 0 35px ${camp?.cor_lado_b || '#3b82f6'}` : 'none', transition: 'all 0.3s' }} />
              ) : (
                <div style={{ width: `${avatarSize * 1.5}px`, height: `${avatarSize * 1.5}px`, borderRadius: avatarShape === 'round' ? '50%' : '16px', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: avatarBorder ? `8px solid ${activeDancerId === challengerId ? (camp?.cor_lado_b || '#3b82f6') : 'var(--border-medium)'}` : 'none', margin: '1rem auto', boxShadow: activeDancerId === challengerId ? `0 0 35px ${camp?.cor_lado_b || '#3b82f6'}` : 'none', transition: 'all 0.3s' }}>
                  <User size={avatarSize * 0.7} style={{ color: 'var(--text-secondary)' }} />
                </div>
              )}
              {activeDancerId === challengerId && (
                <span style={{ position: 'absolute', top: 15, right: -15, backgroundColor: camp?.cor_lado_b || '#3b82f6', color: '#fff', fontSize: '1.2rem', padding: '4px 10px', borderRadius: '12px', fontWeight: '900', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', zIndex: 10 }}>DANÇANDO</span>
              )}
            </div>
            <h3 style={{ fontSize: '2.5rem', fontWeight: '900', textTransform: 'uppercase' }}>{challengerDetails?.nomeArtistico || 'Ninguém'}</h3>
            <div style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--color-primary)', textShadow: '2px 2px 0 #000' }}>{challengerScore} PTs</div>
          </div>
        </div>

        {/* Bottom: Queue */}
        <div style={{ marginTop: 'auto', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: '16px', display: 'flex', justifyContent: 'center', gap: '2rem' }}>
           <h4 style={{ display: 'flex', alignItems: 'center', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px' }}>FILA:</h4>
           {queueDisplayIds.length > 0 ? queueDisplayIds.map(id => {
             const d = getParticipantDetails(id);
             const score = smokeState?.scores?.[id] || 0;
             return (
               <div key={id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', backgroundColor: 'rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '40px' }}>
                 {d?.fotoUrl ? (
                    <img src={getImgUrl(d.fotoUrl)} alt={d.nomeArtistico} style={{ width: `${avatarSize * 0.5}px`, height: `${avatarSize * 0.5}px`, borderRadius: avatarShape === 'round' ? '50%' : '8px', objectFit: 'cover', border: avatarBorder ? '2px solid var(--border-medium)' : 'none' }} />
                 ) : (
                    <div style={{ width: `${avatarSize * 0.5}px`, height: `${avatarSize * 0.5}px`, borderRadius: avatarShape === 'round' ? '50%' : '8px', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: avatarBorder ? '2px solid var(--border-medium)' : 'none' }}><User size={avatarSize * 0.25} /></div>
                 )}
                 <div>
                   <div style={{ fontWeight: '800', fontSize: '1.2rem' }}>{d?.nomeArtistico || 'Dançarino'}</div>
                   <div style={{ fontWeight: '900', color: 'var(--color-success)', fontSize: '1rem' }}>{score} PTs</div>
                 </div>
               </div>
             )
           }) : <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>Fila vazia</div>}
        </div>
      </div>
    );
  };

  const renderChampionScreen = () => {
    let champion = null;
    let runnerUp = null;

    if (camp?.formato_disputa === '7_to_smoke' && smokeChampionId) {
      const d = getParticipantDetails(smokeChampionId);
      if (d) {
        champion = {
          nome: d.nomeArtistico,
          foto_url: d.fotoUrl
        };
      }
    } else {
      const finalRes = getFinalResults();
      champion = finalRes?.champion;
      runnerUp = finalRes?.runnerUp;
    }

    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justify: 'center',
        minHeight: '75vh',
        width: '100%',
        position: 'relative'
      }}>
        {/* Championship Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'rgba(255, 179, 0, 0.2)',
            color: 'var(--color-primary)',
            padding: '0.5rem 1.5rem',
            borderRadius: '50px',
            border: '1px solid var(--color-primary)',
            fontSize: '0.95rem',
            fontWeight: 'bold',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: '0.75rem',
            boxShadow: '0 0 25px rgba(255, 179, 0, 0.4)'
          }}>
            <Trophy size={20} /> GRANDES CAMPEÕES DO TORNEIO <Trophy size={20} />
          </span>
          <h1 style={{ fontSize: '2.8rem', fontWeight: '900', color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
            {camp?.nome || 'CAMPEONATO'}
          </h1>
        </div>

        {/* Podium Showcase */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '2.5rem', flexWrap: 'wrap', width: '100%', maxWidth: '900px', margin: '0 auto' }}>
          
          {/* 2nd Place (Vice-Campeão) */}
          {runnerUp && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '260px',
              backgroundColor: 'rgba(20, 20, 20, 0.88)',
              border: '2px solid #c0c0c0',
              borderRadius: '16px',
              padding: '1.5rem',
              boxShadow: '0 0 25px rgba(192, 192, 192, 0.2)',
              position: 'relative'
            }}>
              <div style={{
                position: 'absolute',
                top: '-18px',
                backgroundColor: '#c0c0c0',
                color: '#000',
                fontWeight: '900',
                padding: '0.25rem 1rem',
                borderRadius: '20px',
                fontSize: '0.8rem',
                letterSpacing: '0.05em'
              }}>
                🥈 2º LUGAR — VICE-CAMPEÃO
              </div>
              {runnerUp.foto_url ? (
                <img src={formatImgUrl(runnerUp.foto_url)} alt="" style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #c0c0c0', marginBottom: '0.75rem', marginTop: '0.5rem' }} />
              ) : (
                <div style={{ width: '90px', height: '90px', borderRadius: '50%', backgroundColor: '#222', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '3px solid #c0c0c0', marginBottom: '0.75rem', marginTop: '0.5rem' }}>
                  <User size={40} style={{ color: '#888' }} />
                </div>
              )}
              <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#fff', textAlign: 'center', margin: '0 0 0.25rem 0' }}>
                {runnerUp.nome}
              </h3>
              <span style={{ fontSize: '0.8rem', color: '#aaa', textTransform: 'uppercase', fontWeight: '600' }}>2º COLOCADO</span>
            </div>
          )}

          {/* 1st Place (CAMPEÃO - Main Spotlight) */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '320px',
            backgroundColor: 'rgba(28, 23, 8, 0.95)',
            border: '3px solid var(--color-primary)',
            borderRadius: '20px',
            padding: '2rem 1.5rem',
            boxShadow: '0 0 45px rgba(255, 179, 0, 0.65), inset 0 0 25px rgba(255, 179, 0, 0.2)',
            position: 'relative',
            transform: 'scale(1.06)',
            zIndex: 2
          }}>
            <div style={{
              position: 'absolute',
              top: '-22px',
              backgroundColor: 'var(--color-primary)',
              color: '#000',
              fontWeight: '900',
              padding: '0.4rem 1.4rem',
              borderRadius: '25px',
              fontSize: '0.95rem',
              letterSpacing: '0.05em',
              boxShadow: '0 0 18px rgba(255, 179, 0, 0.8)'
            }}>
              🏆 1º LUGAR — CAMPEÃO
            </div>
            {champion?.foto_url ? (
              <img src={formatImgUrl(champion.foto_url)} alt="" style={{ width: '130px', height: '130px', borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--color-primary)', marginBottom: '0.75rem', marginTop: '0.5rem', boxShadow: '0 0 25px rgba(255, 179, 0, 0.6)' }} />
            ) : (
              <div style={{ width: '130px', height: '130px', borderRadius: '50%', backgroundColor: '#222', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '4px solid var(--color-primary)', marginBottom: '0.75rem', marginTop: '0.5rem', boxShadow: '0 0 25px rgba(255, 179, 0, 0.6)' }}>
                <Trophy size={60} style={{ color: 'var(--color-primary)' }} />
              </div>
            )}
            <h2 style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--color-primary)', textAlign: 'center', margin: '0 0 0.4rem 0', textShadow: '0 0 12px rgba(255, 179, 0, 0.5)' }}>
              {champion?.nome || 'DANCARINO CAMPEAO'}
            </h2>
            <span style={{ fontSize: '0.85rem', color: '#ffffff', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.08em', backgroundColor: 'rgba(255,179,0,0.2)', padding: '0.25rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(255,179,0,0.4)' }}>
              GRANDE VENCEDOR
            </span>
          </div>

        </div>
      </div>
    );
  };

  const getSponsorsList = () => {
    const list = [];

    // 1. Patrocinadores Master Globais
    if (camp?.masterSponsors && camp.masterSponsors.length > 0) {
      camp.masterSponsors.forEach((m) => {
        list.push({
          id: `master-${m.id}`,
          nome: m.nome_social || 'PATROCINADOR MASTER',
          categoria: '⭐ PATROCÍNIO MASTER GLOBAL',
          cor: '#ffb300',
          tagline: 'Apoiador Master Oficial da Plataforma',
          logoUrl: m.logo_url || '',
          instagram: m.link_social || ''
        });
      });
    }

    // 2. Patrocinadores Vinculados ao Campeonato (Criador)
    if (camp?.patrocinadoresVinculados && camp.patrocinadoresVinculados.length > 0) {
      camp.patrocinadoresVinculados.forEach((item, index) => {
        const s = item.detalhesSponsor || {};
        const colors = ['#ffb300', '#22c55e', '#ef4444', '#3b82f6', '#a855f7', '#ec4899'];
        const chosenColor = colors[index % colors.length];

        list.push({
          id: `local-${item.id || index}`,
          nome: s.nome_social || item.nome_social || item.nome || `PATROCINADOR #${index + 1}`,
          categoria: item.tipo_apoio ? `APOIO: ${item.tipo_apoio.toUpperCase()}` : 'PATROCINADOR OFICIAL',
          cor: chosenColor,
          tagline: item.descricao_ajuda || (item.valor_apoio > 0 ? `Apoio Oficial de R$ ${parseFloat(item.valor_apoio).toFixed(2)}` : 'Parceiro oficial do evento'),
          logoUrl: s.logo_url || item.logo_url || item.logoUrl || '',
          instagram: s.link_social || item.link_social || ''
        });
      });
    } else if (camp?.patrocinadores && camp.patrocinadores.length > 0) {
      camp.patrocinadores.forEach((item, index) => {
        list.push({
          id: `direct-${item.id || index}`,
          nome: item.nome_social || item.nome || `PATROCINADOR #${index + 1}`,
          categoria: item.categoria || item.tipo_apoio || 'PATROCINADOR OFICIAL',
          cor: item.cor || '#ffb300',
          tagline: item.tagline || item.descricao_ajuda || 'Parceiro oficial do evento',
          logoUrl: item.logoUrl || item.logo_url || '',
          instagram: item.instagram || item.link_social || ''
        });
      });
    }

    // 3. Se não houver nenhum patrocinador cadastrado, exibe o fallback padrão
    if (list.length === 0) {
      return [
        {
          id: 'default-flyingboys',
          nome: 'FLYING BOYS CREW DESDE 1977',
          categoria: '⭐ PATROCÍNIO MASTER',
          cor: '#ffb300',
          tagline: 'Pioneiros e Apoiadores Oficiais da Cultura Breaking no Brasil',
          logoUrl: '',
          instagram: 'https://marceloolimpio.com.br'
        }
      ];
    }

    return list;
  };

  // Auto-play Sponsors Slider every 4 seconds when in 'sponsors' mode
  useEffect(() => {
    if (viewMode !== 'sponsors') return;
    const list = getSponsorsList();
    
    const interval = setInterval(() => {
      setSponsorIndex((prev) => (prev + 1) % list.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [viewMode, camp]);

  const renderSponsorsScreen = () => {
    const sponsorsList = getSponsorsList();
    const currentSponsor = sponsorsList[sponsorIndex % sponsorsList.length] || sponsorsList[0];

    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
        animation: 'fadeIn 0.5s ease'
      }}>
        {/* Header Title */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--color-success)',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            fontWeight: 'bold',
            backgroundColor: 'rgba(52, 199, 89, 0.12)',
            border: '1px solid var(--color-success)',
            padding: '4px 16px',
            borderRadius: '20px'
          }}>
            🤝 PARCEIROS & PATROCINADORES OFICIAIS
          </span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#ffffff', marginTop: '0.75rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em' }}>
            APOIO AO MOVIMENTO
          </h2>
        </div>

        {/* Sponsor Spotlight Card */}
        <div
          key={`sponsor_card_${currentSponsor.id}_${sponsorIndex}`}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '750px',
            backgroundColor: 'rgba(15, 15, 15, 0.95)',
            borderRadius: '20px',
            border: `3px solid ${currentSponsor.cor || '#ffb300'}`,
            boxShadow: `0 0 45px ${currentSponsor.cor || '#ffb300'}55`,
            padding: '2.5rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '1.25rem',
            backdropFilter: 'blur(10px)',
            animation: 'sponsorSlideIn 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
          }}
        >
          {/* Category Badge */}
          <span style={{
            fontSize: '0.8rem',
            fontWeight: '900',
            fontFamily: 'var(--font-mono)',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            color: '#000000',
            backgroundColor: currentSponsor.cor || '#ffb300',
            padding: '5px 16px',
            borderRadius: '20px',
            boxShadow: `0 0 15px ${currentSponsor.cor || '#ffb300'}88`
          }}>
            {currentSponsor.categoria || 'PATROCINADOR OFICIAL'}
          </span>

          {/* Logo / Image Display */}
          {currentSponsor.logoUrl ? (
            <img
              src={formatImgUrl(currentSponsor.logoUrl)}
              alt={currentSponsor.nome}
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
              }}
              style={{
                maxHeight: '140px',
                maxWidth: '280px',
                objectFit: 'contain',
                borderRadius: '12px',
                margin: '0.5rem 0'
              }}
            />
          ) : (
            <div style={{
              width: '110px',
              height: '110px',
              borderRadius: '50%',
              backgroundColor: (currentSponsor.cor || '#ffb300') + '22',
              border: `2px solid ${currentSponsor.cor || '#ffb300'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Award size={54} style={{ color: currentSponsor.cor || '#ffb300' }} />
            </div>
          )}

          {/* Sponsor Name */}
          <h1 style={{ fontSize: '3rem', fontWeight: '900', margin: 0, color: '#ffffff', letterSpacing: '0.04em', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
            {currentSponsor.nome}
          </h1>

          {/* Tagline / Description */}
          {currentSponsor.tagline && (
            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '580px', margin: 0, lineHeight: 1.5 }}>
              "{currentSponsor.tagline}"
            </p>
          )}

          {/* Instagram / Handle */}
          {currentSponsor.instagram && (
            <span style={{ fontSize: '0.95rem', color: currentSponsor.cor || '#ffb300', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>
              {currentSponsor.instagram}
            </span>
          )}
        </div>

        {/* Carousel Pagination & Manual Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '2rem' }}>
          <button
            onClick={() => setSponsorIndex((prev) => (prev === 0 ? sponsorsList.length - 1 : prev - 1))}
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              border: '1px solid var(--border-medium)',
              color: '#fff',
              borderRadius: '50%',
              width: '45px',
              height: '45px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.2rem'
            }}
          >
            ‹
          </button>

          {/* Pagination Dots */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {sponsorsList.map((s, idx) => (
              <div
                key={idx}
                onClick={() => setSponsorIndex(idx)}
                style={{
                  width: idx === (sponsorIndex % sponsorsList.length) ? '28px' : '10px',
                  height: '10px',
                  borderRadius: '5px',
                  backgroundColor: idx === (sponsorIndex % sponsorsList.length) ? (currentSponsor.cor || '#22c55e') : '#333',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </div>

          <button
            onClick={() => setSponsorIndex((prev) => (prev + 1) % sponsorsList.length)}
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              border: '1px solid var(--border-medium)',
              color: '#fff',
              borderRadius: '50%',
              width: '45px',
              height: '45px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.2rem'
            }}
          >
            ›
          </button>
        </div>

        {/* Keyframe animation for slide in */}
        <style>{`
          @keyframes sponsorSlideIn {
            from {
              transform: translateY(35px) scale(0.94);
              opacity: 0;
            }
            to {
              transform: translateY(0) scale(1);
              opacity: 1;
            }
          }
        `}</style>
      </div>
    );
  };

  const formatImgUrl = (url) => {
    return getImgUrl(url);
  };

  const colorA = camp?.cor_lado_a || '#ffb300';
  const colorB = camp?.cor_lado_b || '#3b82f6';

  const bgArtRaw = camp?.arte_url || camp?.arte_fundo_url || camp?.banner_url || camp?.foto_url;
  const bgArtUrl = formatImgUrl(bgArtRaw);

  return (
    <div style={{
      backgroundColor: '#050505',
      backgroundImage: (viewMode !== 'live_camera' && !bgStreamEnabled && bgArtUrl)
        ? `linear-gradient(rgba(5, 5, 5, 0.85), rgba(5, 5, 5, 0.85)), url(${bgArtUrl})`
        : 'none',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      minHeight: '100vh',
      color: '#ffffff',
      padding: '2.5rem',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden'
    }}>

      {/* Background Stream Layer (independent toggle) */}
      {bgStreamEnabled && viewMode !== 'live_camera' && (
        <>
          <video
            ref={el => {
              bgVideoRef.current = el;
              if (el) {
                if (bgStream) {
                  el.srcObject = bgStream;
                  el.play().catch(() => {});
                } else {
                  el.srcObject = null;
                }
              }
            }}
            autoPlay
            playsInline
            muted
            style={{
              position: 'absolute',
              top: 0, left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: 0,
              animation: 'bgStreamFadeIn 0.6s ease'
            }}
          />
          {/* Dark gradient overlay for readability */}
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.45) 40%, rgba(0,0,0,0.78) 100%)',
            zIndex: 1
          }} />
          {/* Error overlay */}
          {bgStreamError && (
            <div style={{
              position: 'absolute',
              bottom: '5rem', left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 10,
              backgroundColor: 'rgba(220, 38, 38, 0.9)',
              color: '#fff',
              padding: '0.75rem 1.5rem',
              borderRadius: '10px',
              textAlign: 'center',
              fontSize: '0.8rem',
              maxWidth: '350px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backdropFilter: 'blur(6px)'
            }}>
              <VideoOff size={18} />
              <span>{bgStreamError}</span>
            </div>
          )}
        </>
      )}


      {/* Live Camera Background */}
      {viewMode === 'live_camera' && (
        <>
          {/* Video layer — ref callback ensures srcObject is set on mount */}
          <video
            ref={el => {
              cameraVideoRef.current = el;
              if (el) {
                if (cameraStream) {
                  el.srcObject = cameraStream;
                  el.play().catch(() => {});
                } else {
                  el.srcObject = null;
                }
              }
            }}
            autoPlay
            playsInline
            muted
            style={{
              position: 'absolute',
              top: 0, left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: 0
            }}
          />
          {/* Dark gradient overlay — darkens without touching video GPU compositing */}
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.38) 40%, rgba(0,0,0,0.72) 100%)',
            zIndex: 1
          }} />
          {/* Camera error notice */}
          {cameraError && (
            <div style={{
              position: 'absolute',
              top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 10,
              backgroundColor: 'rgba(220, 38, 38, 0.9)',
              color: '#fff',
              padding: '1.5rem 2rem',
              borderRadius: '12px',
              textAlign: 'center',
              maxWidth: '400px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <VideoOff size={36} />
              <strong style={{ fontSize: '1rem' }}>Câmera Indisponível</strong>
              <p style={{ fontSize: '0.85rem', opacity: 0.9 }}>{cameraError}</p>
            </div>
          )}
          {/* LIVE badge */}
          {!cameraError && cameraStream && (
            <div style={{
              position: 'absolute',
              top: '1.5rem',
              right: '2rem',
              zIndex: 10,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'var(--color-danger)',
              color: '#fff',
              padding: '0.3rem 0.9rem',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: '900',
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.08em',
              boxShadow: '0 0 16px rgba(225, 29, 72, 0.7)',
              animation: 'livePulse 1.8s ease-in-out infinite'
            }}>
              <span style={{
                width: '8px', height: '8px',
                borderRadius: '50%',
                backgroundColor: '#fff',
                display: 'inline-block',
                animation: 'livePulse 1.8s ease-in-out infinite'
              }} />
              AO VIVO
            </div>
          )}
        </>
      )}
      
      {/* Pause Screen overlay */}
      {paused && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(5, 5, 5, 0.95)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '1rem',
          animation: 'fadeIn 0.2s ease'
        }}>
          <ShieldAlert size={80} style={{ color: 'var(--color-primary)' }} />
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '3rem', letterSpacing: '0.1em' }}>
            CAMPEONATO PAUSADO
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem' }}>
            Aguardando sinalização da mesa de controle...
          </p>
        </div>
      )}

      {/* Live camera content overlay wrapper */}
      {viewMode === 'live_camera' && (
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', flex: 1 }}>
          {/* Championship name watermark at bottom */}
          <div style={{
            position: 'absolute',
            bottom: '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.4rem',
            pointerEvents: 'none'
          }}>
            <span style={{
              fontSize: '0.7rem',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.55)',
              fontFamily: 'var(--font-mono)'
            }}>FLYINGMANAGER</span>
            <h2 style={{
              fontSize: '1.6rem',
              fontWeight: '900',
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.06em',
              color: '#fff',
              textShadow: '0 2px 20px rgba(0,0,0,0.9)',
              margin: 0
            }}>
              {camp?.nome || 'CAMPEONATO'}
            </h2>
          </div>
        </div>
      )}

      {/* Keyframes for live badge animation */}
      <style>{`
        @keyframes livePulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        @keyframes bgStreamFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes bgBtnPulse {
          0%, 100% { box-shadow: 0 0 24px rgba(225, 29, 72, 0.6), 0 4px 12px rgba(0,0,0,0.4); }
          50% { box-shadow: 0 0 36px rgba(225, 29, 72, 0.85), 0 4px 16px rgba(0,0,0,0.5); }
        }
        @keyframes faceSlideFromLeft {
          0% {
            transform: translateX(-300px) scale(0.3) rotate(-20deg);
            opacity: 0;
            filter: blur(10px);
          }
          70% {
            transform: translateX(20px) scale(1.1) rotate(3deg);
            opacity: 1;
            filter: blur(0px);
          }
          100% {
            transform: translateX(0) scale(1) rotate(0deg);
            opacity: 1;
            filter: blur(0px);
          }
        }
        @keyframes faceSlideFromRight {
          0% {
            transform: translateX(300px) scale(0.3) rotate(20deg);
            opacity: 0;
            filter: blur(10px);
          }
          70% {
            transform: translateX(-20px) scale(1.1) rotate(-3deg);
            opacity: 1;
            filter: blur(0px);
          }
          100% {
            transform: translateX(0) scale(1) rotate(0deg);
            opacity: 1;
            filter: blur(0px);
          }
        }
        @keyframes vsImpactClash {
          0% {
            transform: scale(0) rotate(-180deg);
            opacity: 0;
          }
          60% {
            transform: scale(1.4) rotate(12deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
      `}</style>

      {/* Screen Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #1a1a1a',
        paddingBottom: '1.5rem',
        marginBottom: '2rem',
        position: 'relative',
        zIndex: 2,
        width: '100%'
      }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 'bold' }}>
            CAMPEONATO
          </span>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '2.2rem', letterSpacing: '0.05em', color: '#ffffff', fontWeight: '900' }}>
            {camp?.nome || 'FLYINGMANAGER CHAMPIONSHIP'}
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, justifyContent: 'flex-end', marginLeft: '2rem', minWidth: 0 }}>
          <SponsorHeaderSlider
            sponsors={camp?.patrocinadoresVinculados}
            intervalSeconds={camp?.tempo_slider_patrocinadores || 5}
            large={true}
            style={{
              maxWidth: '650px',
              minWidth: '380px',
              width: '100%',
              flex: '1 1 auto'
            }}
          />
          {bgStreamEnabled && !bgStreamError && bgStream && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: 'var(--color-danger)',
              color: '#fff',
              padding: '0.25rem 0.7rem',
              borderRadius: '20px',
              fontSize: '0.7rem',
              fontWeight: '900',
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.08em',
              boxShadow: '0 0 12px rgba(225, 29, 72, 0.5)',
              animation: 'livePulse 1.8s ease-in-out infinite'
            }}>
              <span style={{
                width: '6px', height: '6px',
                borderRadius: '50%',
                backgroundColor: '#fff',
                display: 'inline-block',
                animation: 'livePulse 1.8s ease-in-out infinite'
              }} />
              TRANSMISSÃO
            </div>
          )}
        </div>
      </header>

      {/* View router */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 2 }}>
        
        {/* Grand Champion / Podium Screen */}
        {viewMode === 'champion' && renderChampionScreen()}

        {/* Sponsors Slider Screen */}
        {viewMode === 'sponsors' && renderSponsorsScreen()}

        {/* Active Battle Scoreboard */}
        {viewMode === 'battle' && activeBattle && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {camp?.formato_disputa === '7_to_smoke' ? (
              render7ToSmokeScreen()
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {(() => {
                  const comp1 = activeBattle.competidores?.[0];
                  const p1 = comp1 ? getParticipantDetails(comp1.usuario_id) : null;
                  const name1 = p1?.nome_artistico || comp1?.dançarino?.nome || p1?.detalhesUsuario?.nome || 'Dançarino 1';
                  const nickname1 = p1?.apelido ? `"${p1.apelido}"` : '';
                  const crew1 = p1?.crew_grupo ? `(${p1.crew_grupo})` : '';
                  const photo1 = formatImgUrl(comp1?.dançarino?.foto_url || p1?.detalhesUsuario?.foto_url || '');

                  const comp2 = activeBattle.competidores?.[1];
                  const p2 = comp2 ? getParticipantDetails(comp2.usuario_id) : null;
                  const name2 = p2?.nome_artistico || comp2?.dançarino?.nome || p2?.detalhesUsuario?.nome || 'Dançarino 2';
                  const nickname2 = p2?.apelido ? `"${p2.apelido}"` : '';
                  const crew2 = p2?.crew_grupo ? `(${p2.crew_grupo})` : '';
                  const photo2 = formatImgUrl(comp2?.dançarino?.foto_url || p2?.detalhesUsuario?.foto_url || '');

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                      {/* Entry progress dots */}
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        {Array.from({ length: totalEntries }).map((_, i) => (
                          <div key={i} style={{
                            width: i === entryIndex ? '28px' : '10px',
                            height: '10px',
                            borderRadius: '5px',
                            backgroundColor: i < entryIndex ? 'var(--color-success)' : i === entryIndex ? 'var(--color-primary)' : '#333',
                            transition: 'all 0.3s ease'
                          }} />
                        ))}
                      </div>

                      {/* Phase and Round Header */}
                      <div style={{ textAlign: 'center' }}>
                        <span style={{
                          fontSize: '0.85rem',
                          color: 'var(--color-primary)',
                          fontFamily: 'var(--font-mono)',
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          border: '1px solid var(--color-primary)',
                          padding: '4px 12px',
                          borderRadius: '20px',
                      backgroundColor: 'rgba(255, 179, 0, 0.1)',
                      fontWeight: 'bold'
                    }}>
                      {activeBattle.fase === 'eliminatoria' ? 'Fase: Eliminatória' : 'Fase: Chaveamento'}
                    </span>
                    <div style={{ marginTop: '0.75rem', fontSize: '1.1rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      Round {roundNumber}/{totalRounds} · Entrada {entryIndex + 1}/{totalEntries}
                    </div>
                  </div>

                  {/* Dancers Side-by-Side with Entrance Animation from sides to center */}
                  <div
                    key={`battle_clash_${activeBattle.id}_${roundNumber}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: '3.5rem',
                      width: '100%',
                      maxWidth: '920px',
                      margin: '1.25rem 0',
                      perspective: '1000px'
                    }}
                  >
                    {/* Dancer 1 (Left Side Face Coming to Center) */}
                    <div style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', flex: 1, textAlign: 'center',
                      opacity: dancerSlot === 0 ? 1 : 0.45,
                      transition: 'opacity 0.4s ease, transform 0.4s ease',
                      animation: 'faceSlideFromLeft 0.85s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
                    }}>
                      <div style={{ position: 'relative' }}>
                        {photo1 ? (
                          <img
                            src={photo1}
                            alt={name1}
                            style={{
                              width: `${avatarSize}px`,
                              height: `${avatarSize}px`,
                              borderRadius: avatarShape === 'round' ? '50%' : '8px',
                              objectFit: 'cover',
                              border: avatarBorder ? `4px solid ${colorA}` : 'none',
                              boxShadow: dancerSlot === 0 ? `0 0 35px ${colorA}cc` : `0 0 15px ${colorA}44`,
                              transition: 'all 0.4s ease'
                            }}
                          />
                        ) : (
                          <div style={{
                            width: `${avatarSize}px`,
                            height: `${avatarSize}px`,
                            borderRadius: avatarShape === 'round' ? '50%' : '8px',
                            backgroundColor: '#181818',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            border: avatarBorder ? `4px solid ${colorA}` : 'none',
                            boxShadow: dancerSlot === 0 ? `0 0 35px ${colorA}cc` : 'none',
                            transition: 'all 0.4s ease'
                          }}>
                            <User size={avatarSize * 0.45} style={{ color: colorA }} />
                          </div>
                        )}
                        <div style={{
                          position: 'absolute',
                          top: '-12px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: colorA,
                          color: '#000',
                          fontSize: '0.7rem',
                          fontWeight: '900',
                          padding: '3px 10px',
                          borderRadius: '12px',
                          fontFamily: 'var(--font-mono)',
                          whiteSpace: 'nowrap',
                          boxShadow: `0 0 10px ${colorA}aa`
                        }}>
                          {dancerSlot === 0 ? '⚡ EM CENA' : 'LADO A'}
                        </div>
                      </div>
                      <h2 style={{ fontSize: '2.2rem', fontWeight: '900', margin: 0, color: '#ffffff', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>{name1}</h2>
                      {nickname1 && <span style={{ fontSize: '1.1rem', color: 'var(--color-primary)', fontWeight: '700' }}>{nickname1}</span>}
                      {crew1 && <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{crew1}</span>}
                    </div>

                    {/* VS Center / Timer (Clash Impact Animation) */}
                    <div style={{
                      fontSize: timer > 0 ? '2.2rem' : '2.5rem',
                      fontWeight: '900',
                      color: (timer > 0 && timer <= 10) ? 'var(--color-danger)' : 'var(--color-primary)',
                      fontFamily: 'var(--font-mono)',
                      backgroundColor: '#0a0a0a',
                      width: '90px',
                      height: '90px',
                      borderRadius: '50%',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      border: `3px solid ${(timer > 0 && timer <= 10) ? 'var(--color-danger)' : 'var(--color-primary)'}`,
                      boxShadow: (timer > 0 && timer <= 10) ? '0 0 25px rgba(255, 59, 48, 0.6)' : '0 0 25px rgba(255, 179, 0, 0.6)',
                      animation: 'vsImpactClash 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) 0.3s backwards',
                      zIndex: 5,
                      transition: 'all 0.3s ease'
                    }}>
                      {timer > 0 ? `${timer}s` : 'VS'}
                    </div>

                    {/* Dancer 2 (Right Side Face Coming to Center) */}
                    <div style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', flex: 1, textAlign: 'center',
                      opacity: dancerSlot === 1 ? 1 : 0.45,
                      transition: 'opacity 0.4s ease, transform 0.4s ease',
                      animation: 'faceSlideFromRight 0.85s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
                    }}>
                      <div style={{ position: 'relative' }}>
                        {photo2 ? (
                          <img
                            src={photo2}
                            alt={name2}
                            style={{
                              width: `${avatarSize}px`,
                              height: `${avatarSize}px`,
                              borderRadius: avatarShape === 'round' ? '50%' : '8px',
                              objectFit: 'cover',
                              border: avatarBorder ? `4px solid ${colorB}` : 'none',
                              boxShadow: dancerSlot === 1 ? `0 0 35px ${colorB}cc` : `0 0 15px ${colorB}44`,
                              transition: 'all 0.4s ease'
                            }}
                          />
                        ) : (
                          <div style={{
                            width: `${avatarSize}px`,
                            height: `${avatarSize}px`,
                            borderRadius: avatarShape === 'round' ? '50%' : '8px',
                            backgroundColor: '#181818',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            border: avatarBorder ? `4px solid ${colorB}` : 'none',
                            boxShadow: dancerSlot === 1 ? `0 0 35px ${colorB}cc` : 'none',
                            transition: 'all 0.4s ease'
                          }}>
                            <User size={avatarSize * 0.45} style={{ color: colorB }} />
                          </div>
                        )}
                        <div style={{
                          position: 'absolute',
                          top: '-12px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: colorB,
                          color: '#fff',
                          fontSize: '0.7rem',
                          fontWeight: '900',
                          padding: '3px 10px',
                          borderRadius: '12px',
                          fontFamily: 'var(--font-mono)',
                          whiteSpace: 'nowrap',
                          boxShadow: `0 0 10px ${colorB}aa`
                        }}>
                          {dancerSlot === 1 ? '⚡ EM CENA' : 'LADO B'}
                        </div>
                      </div>
                      <h2 style={{ fontSize: '2.2rem', fontWeight: '900', margin: 0, color: '#ffffff', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>{name2}</h2>
                      {nickname2 && <span style={{ fontSize: '1.1rem', color: 'var(--color-primary)', fontWeight: '700' }}>{nickname2}</span>}
                      {crew2 && <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{crew2}</span>}
                    </div>
                  </div>

                  {musica && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.25rem', color: 'var(--text-secondary)', fontSize: '0.95rem', fontFamily: 'var(--font-mono)' }}>
                      <Music size={16} /> {musica}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Judges live score display (Rectangles Grid) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '850px', margin: '0 auto', width: '100%', marginTop: '2rem' }}>
              {(() => {
                const { rounds, judges, matrix } = getGridResults();
                if (rounds.length === 0 || judges.length === 0) return null;

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%' }}>
                    {rounds.map(rNum => (
                      <div key={rNum} style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flex: 1, maxWidth: '600px' }}>
                          {judges.map(jId => {
                            const color = matrix[rNum]?.[jId] || 'transparent';
                            return (
                              <div
                                key={jId}
                                style={{
                                  flex: 1,
                                  height: '45px',
                                  backgroundColor: color,
                                  border: color === 'transparent' ? '2px dashed #444' : '2px solid #000',
                                  borderRadius: '6px',
                                  boxShadow: color !== 'transparent' ? '0 2px 6px rgba(0,0,0,0.5)' : 'none',
                                  transition: 'all 0.3s ease'
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
          )}
        </div>
      )}

        {/* Battle Results view (Fullscreen Grid without judge names) */}
        {viewMode === 'battle_results' && activeBattle && (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '70vh', width: '100%' }}>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5rem', marginBottom: '1.5rem', textAlign: 'center', color: '#fff', letterSpacing: '0.05em' }}>
              RESULTADO DOS JURADOS
            </h2>
            
              {(() => {
                const { rounds, judges, matrix, colorA, colorB } = getGridResults();
                if (rounds.length === 0 || judges.length === 0) {
                  return <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '1.2rem' }}>Nenhum voto registrado ainda.</p>;
                }

                let pointsA = 0;
                let pointsB = 0;
                let tiePoints = 0;
                rounds.forEach(rNum => {
                  judges.forEach(jId => {
                    const color = matrix[rNum]?.[jId];
                    if (color === colorA) pointsA++;
                    else if (color === colorB) pointsB++;
                    else if (color === '#888888') tiePoints++;
                  });
                });

                let winnerColor = 'transparent';
                if (pointsA > pointsB) winnerColor = colorA;
                else if (pointsB > pointsA) winnerColor = colorB;
                else if (pointsA === pointsB && (pointsA > 0 || tiePoints > 0)) winnerColor = '#888888';

                return (
                  <>
                    {/* Dancer Names Legend Header with Points */}
                    <div style={{ display: 'flex', gap: '3rem', marginBottom: '2.5rem', justifyContent: 'center', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'rgba(0,0,0,0.6)', padding: '0.6rem 1.25rem', borderRadius: '30px', border: `2px solid ${colorA}` }}>
                        <div style={{ width: '18px', height: '18px', borderRadius: '4px', backgroundColor: colorA }} />
                        <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#fff' }}>
                          {activeBattle.competidores?.[0]?.nome_artistico || activeBattle.competidores?.[0]?.detalhesUsuario?.nome || 'Lado A'}
                        </span>
                        <span style={{ fontSize: '1.25rem', fontWeight: '900', color: colorA, marginLeft: '0.5rem' }}>({pointsA})</span>
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 'bold', fontSize: '1.2rem' }}>VS</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'rgba(0,0,0,0.6)', padding: '0.6rem 1.25rem', borderRadius: '30px', border: `2px solid ${colorB}` }}>
                        <span style={{ fontSize: '1.25rem', fontWeight: '900', color: colorB, marginRight: '0.5rem' }}>({pointsB})</span>
                        <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#fff' }}>
                          {activeBattle.competidores?.[1]?.nome_artistico || activeBattle.competidores?.[1]?.detalhesUsuario?.nome || 'Lado B'}
                        </span>
                        <div style={{ width: '18px', height: '18px', borderRadius: '4px', backgroundColor: colorB }} />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '850px', alignItems: 'center' }}>
                      {rounds.map(rNum => (
                        <div key={rNum} style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'center' }}>
                          {/* Rectangles Row (Judges) */}
                          <div style={{ display: 'flex', gap: '0.75rem', flex: 1, maxWidth: '650px' }}>
                            {judges.map(jId => {
                              const color = matrix[rNum]?.[jId] || 'transparent';
                              return (
                                <div
                                  key={jId}
                                  style={{
                                    flex: 1,
                                    height: '65px',
                                    backgroundColor: color,
                                    border: color === 'transparent' ? '2px dashed #444' : '2px solid #000',
                                    borderRadius: '6px',
                                    boxShadow: color !== 'transparent' ? '0 4px 12px rgba(0,0,0,0.6)' : 'none',
                                    transition: 'all 0.3s ease'
                                  }}
                                />
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      {/* Winner Full-Width Thinner Rectangle */}
                      <div style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
                        <div style={{ display: 'flex', flex: 1, maxWidth: '650px' }}>
                          <div
                            style={{
                              flex: 1,
                              height: '20px',
                              backgroundColor: winnerColor,
                              border: winnerColor === 'transparent' ? '2px dashed #444' : '2px solid #000',
                              borderRadius: '6px',
                              boxShadow: winnerColor !== 'transparent' ? '0 4px 12px rgba(0,0,0,0.6)' : 'none',
                              transition: 'all 0.5s ease',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {winnerColor !== 'transparent' && winnerColor !== '#888888' && (
                              <span style={{ color: '#000', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px' }}>
                                Vencedor
                              </span>
                            )}
                            {winnerColor === '#888888' && (
                              <span style={{ color: '#000', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px' }}>
                                Empate
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
          </div>
        )}

        {/* Tournament Bracket view */}
        {viewMode === 'brackets' && (
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Trophy size={28} /> CHAVEAMENTO PRINCIPAL ({camp?.tamanho_chaveamento || 8} VAGAS)
            </h2>
            {renderDynamicBracket()}
          </div>
        )}

        {/* Eliminatory Scoreboard standings list */}
        {viewMode === 'scoreboard' && (
          <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', marginBottom: '1.5rem', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Award size={28} /> CLASSIFICAÇÃO GERAL (ELIMINATÓRIAS)
            </h2>
            
            {scoreboardData.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                Nenhuma nota computada na fase classificatória ainda.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {scoreboardData.map((d, index) => (
                  <div key={d.id} style={{
                    display: 'flex',
                    justifyContent: 'between',
                    alignItems: 'center',
                    padding: '1rem 1.5rem',
                    backgroundColor: '#111',
                    border: '1px solid #222',
                    borderRadius: '6px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: '800', width: '30px' }}>
                        #{index + 1}
                      </span>
                      <div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{d.nome}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          Votos recebidos: {d.votosRecebidos}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <span>Corpo: {d.mediaCorpo}</span>
                        <span>Mente: {d.mediaMente}</span>
                        <span>Alma: {d.mediaAlma}</span>
                      </div>
                      <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', color: '#ffffff' }}>
                        {d.mediaTotal}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* QR Codes view */}
        {viewMode === 'qrcodes' && camp && (
          <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', marginBottom: '1.5rem', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={28} style={{ color: 'var(--color-primary)' }} /> CONECTAR AO SISTEMA (QR CODES)
            </h2>
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
              Escaneie o QR Code correspondente ao seu nome para concluir seu cadastro e acessar sua tela de participante.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '2rem', justifyContent: 'center' }}>
              {camp.participantes?.map((p) => {
                const regLink = getRegistrationUrl(p.id, camp?.localIp);
                
                return (
                  <div key={p.id} style={{
                    backgroundColor: '#111',
                    border: '1px solid #222',
                    borderRadius: '8px',
                    padding: '1.25rem',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                    position: 'relative'
                  }}>
                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 'bold',
                      backgroundColor: '#222',
                      color: 'var(--text-secondary)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      textTransform: 'uppercase'
                    }}>
                      {p.role === 'dancer' || p.role === 'dancarino' ? 'Dançarino' : p.role === 'judge' ? 'Jurado' : p.role}
                    </span>
                    
                    <a
                      href={regLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Clique para abrir o perfil deste participante em uma aba separada"
                      style={{
                        textDecoration: 'none',
                        color: 'inherit',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.5rem',
                        width: '100%',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        <LocalQRCode value={regLink} size={130} style={{ cursor: 'pointer' }} />
                        {p.status_cadastro === 'concluido' && (
                          <div style={{
                            position: 'absolute',
                            top: 0, left: 0, right: 0, bottom: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-end',
                            alignItems: 'center',
                            pointerEvents: 'none'
                          }}>
                            <div style={{
                              backgroundColor: 'rgba(5, 5, 5, 0.78)',
                              color: 'var(--color-success)',
                              fontSize: '0.72rem',
                              fontWeight: 'bold',
                              padding: '4px 0',
                              width: '100%',
                              textAlign: 'center',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}>
                              <CheckCircle2 size={13} /> CONCLUÍDO
                            </div>
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', width: '100%' }}>
                        <strong style={{ fontSize: '0.9rem', color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '130px' }}>
                          {p.nome_artistico || p.detalhesUsuario?.nome || 'Pendente'}
                        </strong>
                        {onlineUserIds.includes(String(p.usuario_id)) && (
                          <span style={{
                            fontSize: '0.6rem',
                            fontWeight: 'bold',
                            backgroundColor: 'rgba(34, 197, 94, 0.2)',
                            color: 'var(--color-success)',
                            border: '1px solid rgba(34, 197, 94, 0.4)',
                            padding: '1px 5px',
                            borderRadius: '8px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}>
                            <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--color-success)', boxShadow: '0 0 5px var(--color-success)' }} />
                            ON
                          </span>
                        )}
                      </div>

                      <span style={{
                        fontSize: '0.72rem',
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontWeight: '600'
                      }}>
                        🔗 Abrir em aba separada
                      </span>
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
