import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { List, Music, Disc, Zap } from 'lucide-react';
import { getApiUrl } from '../utils/apiConfig';

export default function Dj({ championshipId }) {
  const { token, user } = useAuth();
  const socket = useSocket();

  const [activeBattle, setActiveBattle] = useState(null);
  const [roundNumber, setRoundNumber] = useState(1);
  const [timer, setTimer] = useState(0);
  const [musica, setMusica] = useState('');
  const [allBattles, setAllBattles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Round notification banner
  const [roundNotification, setRoundNotification] = useState(null);

  const fetchDetails = async () => {
    try {
      const res = await fetch(getApiUrl(`/api/championships/${championshipId}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAllBattles(data.batalhas || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();

    if (!socket || !championshipId) return;

    socket.emit('join_championship', {
      championshipId,
      userId: user?.id,
      role: 'dj'
    });

    // Pre-round notification
    socket.on('round_notification', ({ battleId, roundNumber, dancer1Name, dancer2Name }) => {
      setRoundNotification({ battleId, roundNumber, dancer1Name, dancer2Name });
    });

    socket.on('round_started', ({ battleId, roundNumber, timerSeconds, musica }) => {
      setRoundNotification(null); // Clear notification when round starts
      setRoundNumber(roundNumber);
      setTimer(timerSeconds);
      setMusica(musica || '');

      fetch(getApiUrl(`/api/battles/${battleId}`))
        .then(res => res.json())
        .then(data => {
          setActiveBattle(data);
        });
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

    socket.on('participant_updated', () => {
      fetchDetails();
    });

    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      socket.off('round_started');
      socket.off('telao_view_changed');
      socket.off('participant_updated');
      socket.off('round_notification');
      clearInterval(interval);
    };
  }, [socket, championshipId, token]);

  // Auto-dismiss notification after 5 seconds
  useEffect(() => {
    if (!roundNotification) return;
    const timer = setTimeout(() => setRoundNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [roundNotification]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'var(--font-mono)' }}>
        CARREGANDO TELA DO DJ...
      </div>
    );
  }

  return (
    <div style={{ padding: '1.5rem', maxWidth: '600px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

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
        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
          <Disc size={14} /> Canal do DJ
        </span>
        <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', marginTop: '0.25rem' }}>
          DJ: {user?.nome}
        </h2>
      </div>

      {activeBattle ? (
        <div className="card" style={{ border: '1px solid var(--border-medium)', padding: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>
            BATALHA ATIVA EM ANDAMENTO
          </span>
          <h2 style={{ fontSize: '1.8rem', margin: '0.75rem 0', fontWeight: '800' }}>
            {activeBattle.competidores?.[0]?.dançarino?.nome || 'Dançarino 1'} 
            <span style={{ fontWeight: '300', margin: '0 0.5rem', color: 'var(--text-secondary)' }}>VS</span> 
            {activeBattle.competidores?.[1]?.dançarino?.nome || 'Dançarino 2'}
          </h2>
          <div style={{ fontSize: '3rem', fontWeight: '900', fontFamily: 'var(--font-mono)', margin: '0.5rem 0' }}>
            {timer}s
          </div>
          {musica && (
            <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <Music size={14} /> Tocando: {musica}
            </p>
          )}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '2rem', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
          Aguardando sinalização de batalha ativa.
        </div>
      )}

      {/* Battles schedule list */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <List size={18} /> CRONOGRAMA DE MÚSICA & BATALHAS
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {allBattles.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Nenhuma batalha gerada ainda.</p>
          ) : (
            allBattles.map((b) => (
              <div key={b.id} style={{
                padding: '0.75rem 1rem',
                border: '1px solid var(--border-light)',
                borderRadius: '6px',
                backgroundColor: 'var(--bg-secondary)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <span style={{
                    fontSize: '0.7rem',
                    textTransform: 'uppercase',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: b.fase === 'eliminatoria' ? 'var(--color-primary)' : 'var(--color-success)',
                    color: '#fff',
                    marginRight: '0.5rem',
                    fontWeight: 'bold'
                  }}>
                    {b.fase === 'eliminatoria' ? 'Elimin' : 'Bracket'}
                  </span>
                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                    Batalha #{b.id}
                  </span>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {b.competidores?.map((c, idx) => (
                      <span key={idx}>
                        {c.dançarino?.nome || 'Bye'}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                  {b.musica_atual || 'Sem faixa setada'}
                </div>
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
