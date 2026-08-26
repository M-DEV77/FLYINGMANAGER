import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Send, CheckCircle2, Zap } from 'lucide-react';
import { getApiUrl } from '../utils/apiConfig';

export default function Judge({ championshipId }) {
  const { user } = useAuth();
  const socket = useSocket();

  // Active state received from WebSocket/API
  const [activeBattle, setActiveBattle] = useState(null);
  const [roundNumber, setRoundNumber] = useState(1);
  const [selectedDancerId, setSelectedDancerId] = useState(null);
  const [currentDancerSlot, setCurrentDancerSlot] = useState(0);
  const [camp, setCamp] = useState(null);

  // Scores
  const [notaCorpo, setNotaCorpo] = useState(5.0);
  const [notaMente, setNotaMente] = useState(5.0);
  const [notaAlma, setNotaAlma] = useState(5.0);
  const [submitted, setSubmitted] = useState(false);

  // Entry tracking (to send correct entryIndex on confirm)
  const [currentEntryIndex, setCurrentEntryIndex] = useState(0);

  // Round notification banner
  const [roundNotification, setRoundNotification] = useState(null);

  useEffect(() => {
    if (!socket || !championshipId) return;

    // Join room
    socket.emit('join_championship', {
      championshipId,
      userId: user?.id,
      role: 'jurado'
    });

    // Fetch championship details to get colors
    fetch(getApiUrl(`/api/championships/${championshipId}`), {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => setCamp(data))
      .catch(err => console.error(err));

    // Pre-round notification
    socket.on('round_notification', ({ battleId, roundNumber, dancer1Name, dancer2Name }) => {
      setRoundNotification({ battleId, roundNumber, dancer1Name, dancer2Name });
    });

    // Fetch active battle from socket updates
    socket.on('round_started', ({ battleId, roundNumber, dancerSlot, entryIndex }) => {
      // Clear notification when round actually starts
      setRoundNotification(null);

      // Reset all judge controls & sliders to default state
      setSubmitted(false);
      setNotaCorpo(5.0);
      setNotaMente(5.0);
      setNotaAlma(5.0);

      // Fetch details of this battle via REST
      fetch(getApiUrl(`/api/battles/${battleId}`))
        .then(res => res.json())
        .then(data => {
          setActiveBattle(data);
          setRoundNumber(roundNumber);
          setCurrentDancerSlot(dancerSlot || 0);
          setCurrentEntryIndex(entryIndex ?? 0);
          setSubmitted(false);
          setNotaCorpo(5.0);
          setNotaMente(5.0);
          setNotaAlma(5.0);
          // Auto select dancer based on slot
          if (data.competidores && data.competidores.length > (dancerSlot || 0)) {
            setSelectedDancerId(data.competidores[dancerSlot || 0].usuario_id);
          }
        });
    });

    socket.on('entry_advanced', ({ battleId, roundNumber, dancerSlot, entryIndex }) => {
      setRoundNumber(roundNumber);
      setCurrentDancerSlot(dancerSlot || 0);
      setCurrentEntryIndex(entryIndex ?? 0);
      setSubmitted(false);
      setNotaCorpo(5.0);
      setNotaMente(5.0);
      setNotaAlma(5.0);
      setActiveBattle(prev => {
        if (prev && prev.competidores && prev.competidores.length > (dancerSlot || 0)) {
          setSelectedDancerId(prev.competidores[dancerSlot || 0].usuario_id);
        }
        return prev;
      });
    });

    return () => {
      socket.off('round_started');
      socket.off('entry_advanced');
      socket.off('round_notification');
    };
  }, [socket, championshipId]);

  // Auto-dismiss notification after 5 seconds
  useEffect(() => {
    if (!roundNotification) return;
    const timer = setTimeout(() => setRoundNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [roundNotification]);

  // Real-time vote update when sliders move (debounced 100ms to eliminate socket spam and lag)
  useEffect(() => {
    if (!socket || !activeBattle || !selectedDancerId || submitted) return;

    const timer = setTimeout(() => {
      socket.emit('submit_vote', {
        championshipId,
        battleId: activeBattle.id,
        roundNumber,
        juradoId: user.id,
        juradoNome: user.nome,
        dancarinoId: selectedDancerId,
        notaCorpo: parseFloat(notaCorpo),
        notaMente: parseFloat(notaMente),
        notaAlma: parseFloat(notaAlma)
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [notaCorpo, notaMente, notaAlma, selectedDancerId, activeBattle, roundNumber, socket, user, submitted]);

  const handleFinalSubmit = () => {
    if (!socket || !activeBattle) return;

    const targetDancerId = selectedDancerId || activeBattle?.competidores?.[currentDancerSlot || 0]?.usuario_id || activeBattle?.competidores?.[0]?.usuario_id;
    if (!targetDancerId) {
      console.error('Nenhum dançarino selecionado para votar.');
      return;
    }

    setSubmitted(true);

    // 1. Send final vote payload to backend immediately
    socket.emit('submit_vote', {
      championshipId,
      battleId: activeBattle.id,
      roundNumber,
      juradoId: user.id,
      juradoNome: user.nome,
      dancarinoId: targetDancerId,
      notaCorpo: parseFloat(notaCorpo),
      notaMente: parseFloat(notaMente),
      notaAlma: parseFloat(notaAlma)
    });

    // 2. Emit judge_confirmed to the backend
    socket.emit('judge_confirmed', {
      championshipId,
      battleId: activeBattle.id,
      entryIndex: currentEntryIndex,
      juradoId: user.id,
      juradoNome: user.nome
    });
  };

  const currentTotal = ((parseFloat(notaCorpo) + parseFloat(notaMente) + parseFloat(notaAlma)) / 3).toFixed(1);
  
  const corAtual = currentDancerSlot === 0 
    ? (camp?.cor_lado_a || '#ffb300') 
    : (camp?.cor_lado_b || '#3b82f6');
  
  const nomeAtual = activeBattle?.competidores?.find(c => c.usuario_id === selectedDancerId)?.dançarino?.nome || 'Dançarino';

  return (
    <div style={{ padding: '1rem', maxWidth: '480px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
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
          <Zap size={18} style={{ animation: 'pulse 1s ease-in-out infinite' }} />
          ROUND {roundNotification.roundNumber} PRESTES A INICIAR — {roundNotification.dancer1Name} vs {roundNotification.dancer2Name}
        </div>
      )}

      {/* Header Info */}
      <div style={{ textAlign: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
          Painel de Julgamento Mobile
        </span>
        <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', marginTop: '0.25rem' }}>
          JURADO: {user?.nome}
        </h2>
      </div>

      {!activeBattle ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', margin: 'auto 0', color: 'var(--text-secondary)' }}>
          Aguardando o início do round pelo MC / DJ...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'between' }}>
          
          {/* Battle Header */}
          <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem', textAlign: 'center', borderColor: corAtual, borderWidth: '2px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-primary)' }}>
              ROUND {roundNumber} EM ANDAMENTO
            </span>
            <h3 style={{ fontSize: '1.25rem', marginTop: '0.5rem', fontWeight: 'bold' }}>
              Avaliando agora:
            </h3>
            <div style={{
              backgroundColor: corAtual,
              color: '#fff',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              marginTop: '0.75rem',
              display: 'inline-block',
              fontWeight: 'bold',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
              fontSize: '1.1rem'
            }}>
              {nomeAtual}
            </div>
            
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
              (O MC trocará de dançarino automaticamente no final da entrada)
            </p>

          </div>

          {/* Sliders Container */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1, justifyContent: 'center' }}>
            
            {/* Corpo */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'between', marginBottom: '0.75rem', fontWeight: '600' }}>
                <span>CORPO (Fisicalidade)</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{parseFloat(notaCorpo).toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={notaCorpo}
                onChange={(e) => setNotaCorpo(e.target.value)}
                disabled={submitted}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Avalia técnica, execução e variedade de movimentos.
              </p>
            </div>

            {/* Mente */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'between', marginBottom: '0.75rem', fontWeight: '600' }}>
                <span>MENTE (Criatividade)</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{parseFloat(notaMente).toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={notaMente}
                onChange={(e) => setNotaMente(e.target.value)}
                disabled={submitted}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Avalia originalidade, resposta na batalha e personalidade.
              </p>
            </div>

            {/* Alma */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'between', marginBottom: '0.75rem', fontWeight: '600' }}>
                <span>ALMA (Interpretação)</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{parseFloat(notaAlma).toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={notaAlma}
                onChange={(e) => setNotaAlma(e.target.value)}
                disabled={submitted}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Avalia musicalidade, carisma e presença cênica.
              </p>
            </div>

          </div>

          {/* Bottom Summary & Submit */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontWeight: '600', fontSize: '1rem' }}>NOTA ACUMULADA:</span>
              <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem' }}>{currentTotal}</h2>
            </div>

            <button
              onClick={handleFinalSubmit}
              className="btn btn-primary"
              style={{ width: '100%', display: 'flex', gap: '0.5rem', padding: '1rem' }}
              disabled={submitted}
            >
              {submitted ? (
                <>
                  <CheckCircle2 size={20} /> Voto Confirmado
                </>
              ) : (
                <>
                  <Send size={20} /> Fechar Nota do Round
                </>
              )}
            </button>
          </div>

        </div>
      )}

      {/* Notification animation styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideDown {
          from { transform: translateY(-100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
      `}} />
    </div>
  );
}
