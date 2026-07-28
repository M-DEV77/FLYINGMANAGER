import React, { useEffect, useState, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Trophy, Music, Award, User, Shield, CheckCircle2, Video, VideoOff } from 'lucide-react';
import QRCode from 'qrcode';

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

  // Background stream toggle (independent of viewMode)
  const [bgStreamEnabled, setBgStreamEnabled] = useState(false);
  const [bgStream, setBgStream] = useState(null);
  const [bgStreamError, setBgStreamError] = useState(null);
  const bgVideoRef = useRef(null);
  const [camp, setCamp] = useState(null);
  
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

  const fetchChampionship = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}`, {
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
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}/eliminatory-scoreboard`, {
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

  useEffect(() => {
    fetchChampionship();

    if (!socket || !championshipId) return;

    socket.emit('join_championship', championshipId);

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
      fetch(`http://localhost:5000/api/battles/${battleId}`, {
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

      fetch(`http://localhost:5000/api/battles/${battleId}`, {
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
        fetch(`http://localhost:5000/api/battles/${activeBattleId}`, {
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
      socket.off('participant_updated');
      socket.off('bg_stream_toggled');
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [socket, championshipId]);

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

  const getRectangleResults = () => {
    if (!activeBattle || !activeBattle.competidores) return [];

    const sideA = activeBattle.competidores[0];
    const sideB = activeBattle.competidores[1];

    if (!sideA || !sideB) return [];

    const colorA = camp?.cor_lado_a || '#ff9500';
    const colorB = camp?.cor_lado_b || '#007aff';

    // Group votes by judge
    const judgeVotes = {};
    Object.values(liveVotes).forEach(vote => {
      if (!judgeVotes[vote.juradoId]) {
        judgeVotes[vote.juradoId] = { nome: vote.juradoNome || 'Jurado', rounds: {} };
      }
      if (!judgeVotes[vote.juradoId].rounds[vote.roundNumber]) {
        judgeVotes[vote.juradoId].rounds[vote.roundNumber] = { A: 0, B: 0 };
      }
      
      if (vote.dancarinoId === sideA.usuario_id) {
        judgeVotes[vote.juradoId].rounds[vote.roundNumber].A += parseFloat(vote.notaTotal || 0);
      } else if (vote.dancarinoId === sideB.usuario_id) {
        judgeVotes[vote.juradoId].rounds[vote.roundNumber].B += parseFloat(vote.notaTotal || 0);
      }
    });

    const totalRoundsNum = parseInt(activeBattle.total_rounds || totalRounds || 1);

    return Object.keys(judgeVotes).map(judgeId => {
      const jv = judgeVotes[judgeId];
      const rectangles = [];
      for (let r = 1; r <= totalRoundsNum; r++) {
        const rVotes = jv.rounds[r];
        if (!rVotes) {
          rectangles.push('transparent'); // No vote yet for this round
        } else {
          // Compare A vs B
          if (rVotes.A > rVotes.B) {
            rectangles.push(colorA);
          } else if (rVotes.B > rVotes.A) {
            rectangles.push(colorB);
          } else {
            // Tie (gray)
            rectangles.push('#888');
          }
        }
      }
      return { id: judgeId, nome: jv.nome, rectangles };
    });
  };

  const getParticipantDetails = (usuarioId) => {
    return camp?.participantes?.find(p => p.usuario_id === usuarioId);
  };

  const getBattleBySlot = (slotId) => {
    return camp?.batalhas?.find(b => b.fase === 'chaves' && b.bracket_slot === slotId);
  };

  const renderBracketSlot = (slotId, defaultLabel) => {
    const battle = getBattleBySlot(slotId);
    if (!battle) {
      return (
        <div style={{ padding: '1rem', border: '1px solid #222', borderRadius: '6px', width: '220px', backgroundColor: '#111', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          <strong style={{ display: 'block', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', borderBottom: '1px solid #222', paddingBottom: '0.25rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
            {defaultLabel}
          </strong>
          <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.8rem' }}>A definir</div>
        </div>
      );
    }

    return (
      <div style={{
        padding: '1rem',
        border: battle.status === 'ativa' ? '2px solid #ffb300' : '1px solid #333',
        borderRadius: '6px',
        width: '220px',
        backgroundColor: battle.status === 'ativa' ? '#1c1708' : '#111',
        textAlign: 'left'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', borderBottom: '1px solid #222', paddingBottom: '0.25rem' }}>
          <strong style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>{defaultLabel}</strong>
          <span style={{ fontSize: '0.7rem', color: battle.status === 'ativa' ? '#ffb300' : 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold' }}>
            {battle.status === 'ativa' ? 'Ao Vivo' : battle.status === 'encerrada' ? 'Fim' : 'Pendente'}
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {battle.competidores && battle.competidores.length > 0 ? (
            battle.competidores.map((c, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {c.dançarino?.foto_url ? (
                  <img
                    src={c.dançarino.foto_url}
                    alt=""
                    style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }}
                  />
                ) : (
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#222', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <User size={12} style={{ color: 'var(--text-secondary)' }} />
                  </div>
                )}
                <span style={{ fontSize: '0.85rem', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.dançarino?.nome || 'Bye'}
                </span>
              </div>
            ))
          ) : (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Sem competidores</div>
          )}
        </div>
      </div>
    );
  };

  const colorA = camp?.cor_lado_a || '#ff9500';
  const colorB = camp?.cor_lado_b || '#007aff';

  return (
    <div style={{
      backgroundColor: '#050505',
      backgroundImage: (viewMode !== 'live_camera' && !bgStreamEnabled && camp?.arte_url)
        ? `linear-gradient(rgba(5, 5, 5, 0.85), rgba(5, 5, 5, 0.85)), url(${camp.arte_url})`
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
              backgroundColor: '#e11d48',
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
          <ShieldAlert size={80} style={{ color: '#ffb300' }} />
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
      `}</style>

      {/* Screen Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'between',
        alignItems: 'center',
        borderBottom: '1px solid #1a1a1a',
        paddingBottom: '1.5rem',
        marginBottom: '2rem',
        position: 'relative',
        zIndex: 2
      }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            LIVE STREAM SCREEN
          </span>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', letterSpacing: '0.05em' }}>
            FLYINGMANAGER CHAMPIONSHIP
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {bgStreamEnabled && !bgStreamError && bgStream && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#e11d48',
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
          <div style={{
            fontFamily: 'var(--font-mono)',
            backgroundColor: '#111',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            border: '1px solid #222',
            fontSize: '0.9rem',
            textTransform: 'uppercase'
          }}>
            Status: {viewMode}
          </div>
        </div>
      </header>

      {/* View router */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 2 }}>
        
        {/* Active Battle Scoreboard */}
        {viewMode === 'battle' && activeBattle && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {(() => {
              const comp1 = activeBattle.competidores?.[0];
              const p1 = comp1 ? getParticipantDetails(comp1.usuario_id) : null;
              const name1 = p1?.nome_artistico || comp1?.dançarino?.nome || p1?.detalhesUsuario?.nome || 'Dançarino 1';
              const nickname1 = p1?.apelido ? `"${p1.apelido}"` : '';
              const crew1 = p1?.crew_grupo ? `(${p1.crew_grupo})` : '';
              const photo1 = comp1?.dançarino?.foto_url || p1?.detalhesUsuario?.foto_url || '';

              const comp2 = activeBattle.competidores?.[1];
              const p2 = comp2 ? getParticipantDetails(comp2.usuario_id) : null;
              const name2 = p2?.nome_artistico || comp2?.dançarino?.nome || p2?.detalhesUsuario?.nome || 'Dançarino 2';
              const nickname2 = p2?.apelido ? `"${p2.apelido}"` : '';
              const crew2 = p2?.crew_grupo ? `(${p2.crew_grupo})` : '';
              const photo2 = comp2?.dançarino?.foto_url || p2?.detalhesUsuario?.foto_url || '';

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                  {/* Entry progress dots */}
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    {Array.from({ length: totalEntries }).map((_, i) => (
                      <div key={i} style={{
                        width: i === entryIndex ? '28px' : '10px',
                        height: '10px',
                        borderRadius: '5px',
                        backgroundColor: i < entryIndex ? '#34c759' : i === entryIndex ? '#ffb300' : '#333',
                        transition: 'all 0.3s ease'
                      }} />
                    ))}
                  </div>

                  {/* Phase and Round Header */}
                  <div style={{ textAlign: 'center' }}>
                    <span style={{
                      fontSize: '0.85rem',
                      color: '#ffb300',
                      fontFamily: 'var(--font-mono)',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      border: '1px solid #ffb300',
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

                  {/* Dancers Side-by-Side */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '4rem',
                    width: '100%',
                    maxWidth: '900px',
                    margin: '1rem 0'
                  }}>
                    {/* Dancer 1 */}
                    <div style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', flex: 1, textAlign: 'center',
                      opacity: dancerSlot === 0 ? 1 : 0.45,
                      transition: 'opacity 0.4s ease, transform 0.4s ease',
                      transform: dancerSlot === 0 ? 'scale(1.08)' : 'scale(0.95)'
                    }}>
                      <div style={{ position: 'relative' }}>
                        {photo1 ? (
                          <img
                            src={photo1}
                            alt={name1}
                            style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: `3px solid ${dancerSlot === 0 ? colorA : 'var(--border-medium)'}`, boxShadow: dancerSlot === 0 ? `0 0 24px ${colorA}80` : '0 4px 12px rgba(0,0,0,0.5)', transition: 'all 0.4s ease' }}
                          />
                        ) : (
                          <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#222', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `3px solid ${dancerSlot === 0 ? colorA : 'var(--border-medium)'}`, boxShadow: dancerSlot === 0 ? `0 0 24px ${colorA}66` : 'none', transition: 'all 0.4s ease' }}>
                            <User size={48} style={{ color: 'var(--text-secondary)' }} />
                          </div>
                        )}
                        {dancerSlot === 0 && (
                          <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', backgroundColor: colorA, color: '#000', fontSize: '0.6rem', fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                            EM CENA
                          </div>
                        )}
                      </div>
                      <h2 style={{ fontSize: '2rem', fontWeight: '900', margin: 0 }}>{name1}</h2>
                      {nickname1 && <span style={{ fontSize: '1.1rem', color: '#ffb300', fontWeight: '600' }}>{nickname1}</span>}
                      {crew1 && <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{crew1}</span>}
                    </div>

                    {/* VS Center */}
                    <div style={{
                      fontSize: '2rem',
                      fontWeight: '300',
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                      backgroundColor: '#111',
                      width: '60px',
                      height: '60px',
                      borderRadius: '50%',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      border: '1px solid #222',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                    }}>
                      VS
                    </div>

                    {/* Dancer 2 */}
                    <div style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', flex: 1, textAlign: 'center',
                      opacity: dancerSlot === 1 ? 1 : 0.45,
                      transition: 'opacity 0.4s ease, transform 0.4s ease',
                      transform: dancerSlot === 1 ? 'scale(1.08)' : 'scale(0.95)'
                    }}>
                      <div style={{ position: 'relative' }}>
                        {photo2 ? (
                          <img
                            src={photo2}
                            alt={name2}
                            style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: `3px solid ${dancerSlot === 1 ? colorB : 'var(--border-medium)'}`, boxShadow: dancerSlot === 1 ? `0 0 24px ${colorB}80` : '0 4px 12px rgba(0,0,0,0.5)', transition: 'all 0.4s ease' }}
                          />
                        ) : (
                          <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#222', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `3px solid ${dancerSlot === 1 ? colorB : 'var(--border-medium)'}`, boxShadow: dancerSlot === 1 ? `0 0 24px ${colorB}66` : 'none', transition: 'all 0.4s ease' }}>
                            <User size={48} style={{ color: 'var(--text-secondary)' }} />
                          </div>
                        )}
                        {dancerSlot === 1 && (
                          <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', backgroundColor: colorB, color: '#fff', fontSize: '0.6rem', fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                            EM CENA
                          </div>
                        )}
                      </div>
                      <h2 style={{ fontSize: '2rem', fontWeight: '900', margin: 0 }}>{name2}</h2>
                      {nickname2 && <span style={{ fontSize: '1.1rem', color: '#ffb300', fontWeight: '600' }}>{nickname2}</span>}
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

            {/* Timer or MC control indicator */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              margin: '1.5rem 0'
            }}>
              {timer > 0 ? (
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '8rem',
                  fontWeight: '900',
                  lineHeight: '1',
                  padding: '1.5rem 3rem',
                  border: `4px solid ${timer <= 10 && timer > 0 ? '#ff3b30' : '#ffffff'}`,
                  borderRadius: '16px',
                  color: timer <= 10 && timer > 0 ? '#ff3b30' : '#ffffff',
                  textShadow: timer <= 10 && timer > 0 ? '0 0 20px rgba(255, 59, 48, 0.4)' : 'none',
                  minWidth: '280px',
                  textAlign: 'center',
                  transition: 'color 0.3s ease, border-color 0.3s ease'
                }}>
                  {timer}s
                </div>
              ) : (
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '2rem',
                  fontWeight: '700',
                  padding: '1.5rem 3rem',
                  border: '4px solid #555',
                  borderRadius: '16px',
                  color: '#aaa',
                  textAlign: 'center',
                  letterSpacing: '0.08em'
                }}>
                  ∞ MC CONTROLA
                </div>
              )}
            </div>

            {/* Judges live score display (Rectangles) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '800px', margin: '0 auto', width: '100%', marginTop: '2rem' }}>
              <h3 style={{ fontSize: '1rem', fontFamily: 'var(--font-mono)', textAlign: 'center', color: 'var(--text-secondary)' }}>
                VOTAÇÃO PARCIAL (RETÂNGULOS)
              </h3>
              
              {(() => {
                const results = getRectangleResults();
                if (results.length === 0) return <p style={{textAlign:'center', color:'var(--text-muted)'}}>Aguardando votos parciais...</p>;

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {results.map(res => (
                      <div key={res.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#111', padding: '1rem', borderRadius: '8px', border: '1px solid #222' }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold' }}>{res.nome}</h4>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {res.rectangles.map((color, idx) => (
                            <div key={idx} style={{ 
                              width: '40px', 
                              height: '20px', 
                              backgroundColor: color, 
                              border: color === 'transparent' ? '1px dashed #444' : '1px solid #000',
                              borderRadius: '4px',
                              boxShadow: color !== 'transparent' ? '0 2px 4px rgba(0,0,0,0.5)' : 'none'
                            }} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Battle Results view (Fullscreen Rectangles) */}
        {viewMode === 'battle_results' && activeBattle && (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5rem', marginBottom: '3rem', textAlign: 'center', color: '#fff' }}>
              RESULTADO DOS JURADOS
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', maxWidth: '900px' }}>
              {(() => {
                const results = getRectangleResults();
                if (results.length === 0) return <p style={{textAlign:'center', color:'var(--text-muted)'}}>Nenhum voto registrado.</p>;

                return results.map(res => (
                  <div key={res.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#111', padding: '1.5rem 2rem', borderRadius: '12px', border: '2px solid #333' }}>
                    <h4 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{res.nome}</h4>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      {res.rectangles.map((color, idx) => (
                        <div key={idx} style={{ 
                          width: '60px', 
                          height: '35px', 
                          backgroundColor: color, 
                          border: color === 'transparent' ? '2px dashed #555' : '2px solid #000',
                          borderRadius: '6px',
                          boxShadow: color !== 'transparent' ? '0 4px 8px rgba(0,0,0,0.6)' : 'none'
                        }} />
                      ))}
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        )}

        {/* Tournament Bracket view */}
        {viewMode === 'brackets' && (
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Trophy size={28} /> CHAVEAMENTO PRINCIPAL
            </h2>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '2.5rem',
              flexWrap: 'wrap',
              minHeight: '350px'
            }}>
              
              {/* Quarterfinals Slots representation */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h4 style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '0.5rem' }}>QUARTAS DE FINAL</h4>
                {renderBracketSlot(1, "Batalha #1")}
                {renderBracketSlot(2, "Batalha #2")}
                {renderBracketSlot(3, "Batalha #3")}
                {renderBracketSlot(4, "Batalha #4")}
              </div>

              {/* Semifinals Slots representation */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
                <h4 style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '0.5rem' }}>SEMI-FINAL</h4>
                {renderBracketSlot(5, "Batalha #5")}
                {renderBracketSlot(6, "Batalha #6")}
              </div>

              {/* Finals Slots representation */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', justifyContent: 'center' }}>
                <h4 style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '0.5rem' }}>FINAL</h4>
                {renderBracketSlot(7, "Batalha #7")}
              </div>

            </div>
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
              <ShieldAlert size={28} style={{ color: '#ffb300' }} /> CONECTAR AO SISTEMA (QR CODES)
            </h2>
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
              Escaneie o QR Code correspondente ao seu nome para concluir seu cadastro e acessar sua tela de participante.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '2rem', justifyContent: 'center' }}>
              {camp.participantes?.map((p) => {
                // QR codes must ALWAYS use the real LAN IP so phones can reach the URL
                // camp.localIp is prioritized (192.168.x.x / 10.x.x.x), falling back to current origin
                const origin = (camp.localIp && camp.localIp !== 'localhost')
                  ? `http://${camp.localIp}:5173`
                  : window.location.origin;
                const regLink = `${origin}${window.location.pathname}#complete-registration/${p.id}`;
                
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
                    transition: 'border-color 0.2s ease',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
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
                      {p.role}
                    </span>
                    
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                      <LocalQRCode value={regLink} size={130} />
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
                            color: '#34c759',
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

                    
                    <strong style={{ fontSize: '0.9rem', color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                      {p.nome_artistico || p.detalhesUsuario?.nome || 'Pendente'}
                    </strong>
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
