const { Voto, Batalha, BatalhaParticipante, CampeonatoParticipante } = require('../models');

// In-memory tracking for judge confirmations per battle entry
// Key: `${battleId}:${entryIndex}` → { confirmed: Set<juradoId>, totalJudges: number }
const confirmations = new Map();

// In-memory tracking for online participants per championship
// championshipPresence: Map<championshipId, Map<userId, Set<socketId>>>
const championshipPresence = new Map();
// socketMetadata: Map<socketId, { championshipId, userId, role }>
const socketMetadata = new Map();

function getConfirmationKey(battleId, entryIndex) {
  return `${battleId}:${entryIndex}`;
}

function broadcastOnlineUsers(io, championshipId) {
  const presenceMap = championshipPresence.get(String(championshipId));
  const onlineUserIds = presenceMap ? Array.from(presenceMap.keys()) : [];
  io.to(`championship_${championshipId}`).emit('online_participants_updated', {
    championshipId: String(championshipId),
    onlineUserIds
  });
}

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join room for a specific championship & register presence
    socket.on('join_championship', (payload) => {
      let championshipId;
      let userId = null;
      let role = null;

      if (typeof payload === 'object' && payload !== null) {
        championshipId = String(payload.championshipId);
        userId = payload.userId ? String(payload.userId) : null;
        role = payload.role || null;
      } else {
        championshipId = String(payload);
      }

      if (!championshipId || championshipId === 'undefined') return;

      socket.join(`championship_${championshipId}`);
      console.log(`Socket ${socket.id} joined championship room: championship_${championshipId} (User: ${userId}, Role: ${role})`);

      if (userId) {
        socketMetadata.set(socket.id, { championshipId, userId, role });

        if (!championshipPresence.has(championshipId)) {
          championshipPresence.set(championshipId, new Map());
        }
        const presenceMap = championshipPresence.get(championshipId);
        if (!presenceMap.has(userId)) {
          presenceMap.set(userId, new Set());
        }
        presenceMap.get(userId).add(socket.id);

        broadcastOnlineUsers(io, championshipId);
      } else {
        // Envia estado atual mesmo se não for usuário identificado
        const presenceMap = championshipPresence.get(championshipId);
        socket.emit('online_participants_updated', {
          championshipId,
          onlineUserIds: presenceMap ? Array.from(presenceMap.keys()) : []
        });
      }
    });

    // Request online participants list on demand
    socket.on('get_online_participants', (championshipId) => {
      const champIdStr = String(championshipId);
      const presenceMap = championshipPresence.get(champIdStr);
      socket.emit('online_participants_updated', {
        championshipId: champIdStr,
        onlineUserIds: presenceMap ? Array.from(presenceMap.keys()) : []
      });
    });

    // DJ starts a battle: configures total rounds, timer, music
    socket.on('start_battle_round', async ({ championshipId, battleId, roundNumber, totalRounds, timerSeconds, musica, totalJudges }) => {
      try {
        await Batalha.update(
          { status: 'ativa', round_atual: roundNumber, musica_atual: musica || '' },
          { where: { id: battleId } }
        );

        const total = (totalRounds || 1) * 2;
        const entryIndex = 0;

        // Fetch competitor names for the notification
        let dancer1Name = 'Dançarino 1';
        let dancer2Name = 'Dançarino 2';
        try {
          const battle = await Batalha.findByPk(battleId, {
            include: [{
              model: BatalhaParticipante,
              as: 'competidores',
              include: [{ model: require('../models/Usuario'), as: 'dançarino', attributes: ['id', 'nome'] }]
            }]
          });
          if (battle && battle.competidores) {
            dancer1Name = battle.competidores[0]?.dançarino?.nome || 'Dançarino 1';
            dancer2Name = battle.competidores[1]?.dançarino?.nome || 'Dançarino 2';
          }
        } catch (fetchErr) {
          console.error('Error fetching battle competitors for notification:', fetchErr);
        }

        // 1. Emit pre-round notification to all participants
        io.to(`championship_${championshipId}`).emit('round_notification', {
          battleId,
          roundNumber,
          totalRounds: totalRounds || 1,
          dancer1Name,
          dancer2Name
        });

        // 2. Clear all previous confirmations for all entries of this battle and set up fresh tracking
        for (let i = 0; i < total; i++) {
          confirmations.delete(getConfirmationKey(battleId, i));
        }

        const key = getConfirmationKey(battleId, entryIndex);
        confirmations.set(key, {
          confirmed: new Set(),
          totalJudges: totalJudges || 0
        });

        // 3. Emit round_started after a brief delay to let notification display
        io.to(`championship_${championshipId}`).emit('round_started', {
          battleId,
          roundNumber,
          totalRounds: totalRounds || 1,
          totalEntries: total,
          entryIndex,
          dancerSlot: 0,
          timerSeconds,
          musica
        });

        // 4. Emit initial confirmation status (all pending)
        io.to(`championship_${championshipId}`).emit('judge_confirmation_status', {
          battleId,
          entryIndex,
          confirmedJudgeIds: [],
          totalJudges: totalJudges || 0
        });

        console.log(`Battle ${battleId} started (${total} entries, ${totalRounds} rounds, ${totalJudges} judges) in Championship ${championshipId}`);
      } catch (error) {
        console.error('Error starting round:', error);
      }
    });

    // Judge confirms their final vote for the current entry
    socket.on('judge_confirmed', ({ championshipId, battleId, entryIndex, juradoId, juradoNome }) => {
      const key = getConfirmationKey(battleId, entryIndex);
      let tracking = confirmations.get(key);

      if (!tracking) {
        // If no tracking exists yet, create one (fallback)
        tracking = { confirmed: new Set(), totalJudges: 0 };
        confirmations.set(key, tracking);
      }

      tracking.confirmed.add(juradoId);

      // Broadcast updated confirmation status to the room
      io.to(`championship_${championshipId}`).emit('judge_confirmation_status', {
        battleId,
        entryIndex,
        confirmedJudgeIds: Array.from(tracking.confirmed),
        confirmedJudgeNames: [], // Will be filled client-side
        totalJudges: tracking.totalJudges
      });

      io.to(`championship_${championshipId}`).emit('judge_confirmed', {
        battleId,
        entryIndex,
        juradoId,
        juradoNome,
        confirmedJudgeIds: Array.from(tracking.confirmed),
        totalJudges: tracking.totalJudges
      });

      console.log(`Judge ${juradoNome} (${juradoId}) confirmed vote for Battle ${battleId} entry ${entryIndex}. (${tracking.confirmed.size}/${tracking.totalJudges})`);
    });

    // MC advances to next dancer entry
    socket.on('next_entry', async ({ championshipId, battleId, entryIndex, totalRounds, totalEntries, timerSeconds, musica, forceAdvance }) => {
      try {
        // Check judge confirmations for the CURRENT entry (entryIndex - 1 since entryIndex is the NEXT one)
        const currentEntryIndex = entryIndex - 1;
        const key = getConfirmationKey(battleId, currentEntryIndex);
        const tracking = confirmations.get(key);

        if (!forceAdvance && tracking && tracking.totalJudges > 0) {
          const confirmedCount = tracking.confirmed.size;
          if (confirmedCount < tracking.totalJudges) {
            // Block advancement — not all judges confirmed
            const pendingCount = tracking.totalJudges - confirmedCount;
            socket.emit('advance_blocked', {
              battleId,
              entryIndex: currentEntryIndex,
              confirmedCount,
              totalJudges: tracking.totalJudges,
              pendingCount,
              message: `Ainda faltam ${pendingCount} jurado(s) confirmar a nota. Aguarde ou use "Forçar Avanço".`
            });
            console.log(`Advance BLOCKED for Battle ${battleId} entry ${currentEntryIndex}: ${confirmedCount}/${tracking.totalJudges} judges confirmed.`);
            return;
          }
        }

        // All confirmed (or forced) — proceed with advancement
        const newRound = Math.floor(entryIndex / 2) + 1;
        const dancerSlot = entryIndex % 2;

        await Batalha.update(
          { round_atual: newRound },
          { where: { id: battleId } }
        );

        // Set up confirmation tracking for the new entry
        const newKey = getConfirmationKey(battleId, entryIndex);
        const newTotalJudges = tracking ? tracking.totalJudges : 0;
        confirmations.set(newKey, {
          confirmed: new Set(),
          totalJudges: newTotalJudges
        });

        // Clean up old entry tracking
        confirmations.delete(key);

        io.to(`championship_${championshipId}`).emit('entry_advanced', {
          battleId,
          roundNumber: newRound,
          totalRounds,
          entryIndex,
          totalEntries,
          dancerSlot,
          timerSeconds,
          musica
        });

        // Emit fresh confirmation status for new entry
        io.to(`championship_${championshipId}`).emit('judge_confirmation_status', {
          battleId,
          entryIndex,
          confirmedJudgeIds: [],
          totalJudges: newTotalJudges
        });

        console.log(`Entry ${entryIndex + 1}/${totalEntries} | Round ${newRound}/${totalRounds} | Dancer slot ${dancerSlot + 1} | Battle ${battleId}`);
      } catch (error) {
        console.error('Error advancing entry:', error);
      }
    });

    // In-memory queue for non-blocking DB persistence of live votes
    const pendingDbVotes = new Map();

    const saveVoteToDb = async (votePayload) => {
      try {
        const { battleId, roundNumber, juradoId, dancarinoId, corpo, mente, alma, total } = votePayload;
        const [voto, created] = await Voto.findOrCreate({
          where: { batalha_id: battleId, round_numero: roundNumber, jurado_id: juradoId, dancarino_id: dancarinoId },
          defaults: { nota_corpo: corpo, nota_mente: mente, nota_alma: alma, nota_total: total }
        });

        if (!created) {
          voto.nota_corpo = corpo;
          voto.nota_mente = mente;
          voto.nota_alma = alma;
          voto.nota_total = total;
          await voto.save();
        }
      } catch (err) {
        console.error('Error saving debounced vote to DB:', err);
      }
    };

    // Judge submits their vote
    socket.on('submit_vote', async ({ championshipId, battleId, roundNumber, juradoId, juradoNome, dancarinoId, notaCorpo, notaMente, notaAlma }) => {
      try {
        const corpo = parseFloat(notaCorpo);
        const mente = parseFloat(notaMente);
        const alma = parseFloat(notaAlma);
        const total = parseFloat(((corpo + mente + alma) / 3).toFixed(2));

        // 1. Instantly broadcast live vote to room for zero-latency UI updates
        io.to(`championship_${championshipId}`).emit('vote_received', {
          battleId, roundNumber, juradoId, juradoNome, dancarinoId,
          notaCorpo: corpo, notaMente: mente, nota_alma: alma, notaTotal: total
        });

        // 2. Persist to DB asynchronously in background immediately
        saveVoteToDb({ battleId, roundNumber, juradoId, dancarinoId, corpo, mente, alma, total });
      } catch (error) {
        console.error('Error submitting vote:', error);
        socket.emit('error_message', { message: 'Erro ao salvar o seu voto.' });
      }
    });

    // Pause/Resume
    socket.on('toggle_pause', ({ championshipId, paused }) => {
      io.to(`championship_${championshipId}`).emit('pause_toggled', { paused });
      console.log(`Championship ${championshipId} pause status set to: ${paused}`);
    });

    // Telão view change (MC/DJ)
    socket.on('change_telao_view', ({ championshipId, viewMode, activeBattleId }) => {
      io.to(`championship_${championshipId}`).emit('telao_view_changed', { viewMode, activeBattleId });
      console.log(`Championship ${championshipId} screen view changed to: ${viewMode}`);
    });

    // Background stream toggle (Presenter → Telão)
    socket.on('toggle_bg_stream', ({ championshipId, enabled }) => {
      io.to(`championship_${championshipId}`).emit('bg_stream_toggled', { enabled });
      console.log(`Championship ${championshipId} background stream: ${enabled ? 'ON' : 'OFF'}`);
    });

    // Avatar styling (Presenter -> Telão)
    socket.on('update_avatar_style', ({ championshipId, size, shape, border }) => {
      io.to(`championship_${championshipId}`).emit('avatar_style_updated', { size, shape, border });
      console.log(`Championship ${championshipId} avatar style updated: size=${size}, shape=${shape}, border=${border}`);
    });

    // Stop timer (Presenter -> Telão)
    socket.on('stop_timer', ({ championshipId }) => {
      io.to(`championship_${championshipId}`).emit('timer_stopped');
      console.log(`Championship ${championshipId} timer stopped (reset to 0)`);
    });

    // 7 to Smoke - Start Global Timer
    socket.on('smoke_start_global_timer', ({ championshipId, battleId, durationMinutes }) => {
      io.to(`championship_${championshipId}`).emit('smoke_global_timer_started', { battleId, durationMinutes, startTime: Date.now() });
      console.log(`Championship ${championshipId} - 7 to Smoke global timer started for ${durationMinutes} mins`);
    });

    // 7 to Smoke - Set Active Dancer (Highlight who is dancing)
    socket.on('smoke_set_active_dancer', async ({ championshipId, battleId, dancerId }) => {
      try {
        if (battleId) {
          const battle = await Batalha.findByPk(battleId);
          if (battle && battle.detalhes) {
            const detalhes = typeof battle.detalhes === 'string' ? JSON.parse(battle.detalhes) : battle.detalhes;
            detalhes.activeDancerId = dancerId;
            await battle.update({ detalhes: JSON.stringify(detalhes) });
          }
        }
      } catch (e) {
        console.error('Error persisting active dancer in smoke battle:', e);
      }
      io.to(`championship_${championshipId}`).emit('smoke_active_dancer_changed', { battleId, dancerId });
    });

    // 7 to Smoke - Assign Win
    socket.on('smoke_assign_win', async ({ championshipId, battleId, winnerId, loserId }) => {
      try {
        const battle = await Batalha.findByPk(battleId);
        if (battle && battle.detalhes) {
          const detalhes = JSON.parse(battle.detalhes);
          
          // Increment score
          if (detalhes.scores[winnerId] !== undefined) {
            detalhes.scores[winnerId] += 1;
          }

          // Move loser to end of queue
          detalhes.queue = detalhes.queue.filter(id => id !== loserId && id !== winnerId);
          detalhes.queue.push(loserId);
          
          // New king is the winner
          detalhes.king = winnerId;
          // New challenger is the next in queue
          detalhes.challenger = detalhes.queue.length > 0 ? detalhes.queue[0] : null;

          await battle.update({ detalhes: JSON.stringify(detalhes) });

          // Broadcast new state
          io.to(`championship_${championshipId}`).emit('smoke_state_updated', {
            battleId,
            detalhes
          });
          console.log(`7 to Smoke - Win assigned to ${winnerId}, new challenger is ${detalhes.challenger}`);

          // Check for automatic win condition
          const targetScore = parseInt(detalhes.targetScore);
          if (targetScore > 0 && detalhes.scores[winnerId] >= targetScore) {
             console.log(`Championship ${championshipId} - ${winnerId} reached target score ${targetScore}. Ending battle.`);
             await battle.update({ status: 'encerrada', vencedor_id: winnerId });
             io.to(`championship_${championshipId}`).emit('smoke_champion_crowned', { battleId, championId: winnerId });
             io.to(`championship_${championshipId}`).emit('timer_stopped');
          }
        }
      } catch (error) {
        console.error('Error assigning smoke win:', error);
      }
    });

    // 7 to Smoke - End by Timeout
    socket.on('smoke_end_by_timeout', async ({ championshipId, battleId }) => {
      try {
        const battle = await Batalha.findByPk(battleId);
        if (battle && battle.detalhes) {
           const detalhes = JSON.parse(battle.detalhes);
           const scores = detalhes.scores || {};
           
           // Find the one with most points
           let bestUser = null;
           let highestScore = -1;
           for (const [uid, score] of Object.entries(scores)) {
             if (score > highestScore) {
               highestScore = score;
               bestUser = uid;
             }
           }
           
           if (bestUser) {
             console.log(`Championship ${championshipId} - Timeout reached. Winner is ${bestUser} with ${highestScore} points.`);
             await battle.update({ status: 'encerrada', vencedor_id: bestUser });
             io.to(`championship_${championshipId}`).emit('smoke_champion_crowned', { battleId, championId: bestUser });
           }
        }
      } catch(err) {
        console.error('Error ending smoke by timeout:', err);
      }
    });

    // 7 to Smoke - Reset
    socket.on('smoke_reset_battle', async ({ championshipId, battleId }) => {
      try {
        const battle = await Batalha.findByPk(battleId);
        if (battle) {
          const detalhes = typeof battle.detalhes === 'string' ? JSON.parse(battle.detalhes || '{}') : (battle.detalhes || {});
          const allIds = detalhes.scores ? Object.keys(detalhes.scores) : [];
          const initialScores = {};
          allIds.forEach(id => initialScores[id] = 0);

          const newDetalhes = {
            ...detalhes,
            scores: initialScores,
            king: allIds.length > 0 ? allIds[0] : null,
            challenger: allIds.length > 1 ? allIds[1] : null,
            queue: allIds.length > 2 ? allIds.slice(2) : []
          };

          await battle.update({ detalhes: JSON.stringify(newDetalhes) });
          
          io.to(`championship_${championshipId}`).emit('smoke_state_updated', {
            battleId,
            detalhes: newDetalhes
          });
          io.to(`championship_${championshipId}`).emit('timer_stopped'); // Stop timer if running
          console.log(`Championship ${championshipId} - 7 to Smoke reset for battle ${battleId}`);
        }
      } catch (error) {
        console.error('Error resetting smoke battle:', error);
      }
    });

    // 7 to Smoke - Update Config
    socket.on('smoke_update_config', async ({ championshipId, battleId, hasTimeLimit, timeLimitMinutes, targetScore }) => {
      try {
        const battle = await Batalha.findByPk(battleId);
        if (battle) {
          const detalhes = typeof battle.detalhes === 'string' ? JSON.parse(battle.detalhes || '{}') : (battle.detalhes || {});
          
          detalhes.hasTimeLimit = hasTimeLimit;
          detalhes.timeLimitMinutes = timeLimitMinutes;
          detalhes.targetScore = targetScore;

          await battle.update({ detalhes: JSON.stringify(detalhes) });
          
          io.to(`championship_${championshipId}`).emit('smoke_state_updated', {
            battleId,
            detalhes
          });
          console.log(`Championship ${championshipId} - 7 to Smoke config updated: TimeLimit=${hasTimeLimit ? timeLimitMinutes : 'No'}, Target=${targetScore}`);
        }
      } catch (error) {
        console.error('Error updating smoke config:', error);
      }
    });

    // 7 to Smoke - Load Participants
    socket.on('smoke_load_participants', async ({ championshipId, battleId }) => {
      try {
        const battle = await Batalha.findByPk(battleId);
        if (battle) {
          // Get all dancers registered in championship
          const CampeonatoParticipante = require('../models/CampeonatoParticipante');
          const BatalhaParticipante = require('../models/BatalhaParticipante');
          const participants = await CampeonatoParticipante.findAll({
            where: { campeonato_id: championshipId, role: 'dancarino' }
          });
          const userIds = participants.map(p => p.usuario_id);

          // Delete existing BatalhaParticipante for this battle
          await BatalhaParticipante.destroy({ where: { batalha_id: battleId } });

          // Insert new ones
          for (const uid of userIds) {
            await BatalhaParticipante.create({ batalha_id: battleId, usuario_id: uid });
          }

          // Reset the scores and queue
          const initialScores = {};
          userIds.forEach(id => initialScores[id] = 0);

          const newDetalhes = {
            scores: initialScores,
            king: userIds.length > 0 ? userIds[0] : null,
            challenger: userIds.length > 1 ? userIds[1] : null,
            queue: userIds.length > 2 ? userIds.slice(2) : []
          };

          await battle.update({ detalhes: JSON.stringify(newDetalhes) });
          
          io.to(`championship_${championshipId}`).emit('smoke_state_updated', {
            battleId,
            detalhes: newDetalhes
          });
          io.to(`championship_${championshipId}`).emit('participant_updated'); // Trigger re-fetch of battle details
          
          console.log(`Championship ${championshipId} - 7 to Smoke loaded ${userIds.length} participants for battle ${battleId}`);
        }
      } catch (error) {
        console.error('Error loading participants into smoke battle:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      if (socketMetadata.has(socket.id)) {
        const { championshipId, userId } = socketMetadata.get(socket.id);
        socketMetadata.delete(socket.id);

        if (championshipPresence.has(championshipId)) {
          const presenceMap = championshipPresence.get(championshipId);
          if (presenceMap.has(userId)) {
            const userSockets = presenceMap.get(userId);
            userSockets.delete(socket.id);
            if (userSockets.size === 0) {
              presenceMap.delete(userId);
            }
          }
          broadcastOnlineUsers(io, championshipId);
        }
      }
    });
  });
};
