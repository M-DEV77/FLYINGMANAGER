const { Batalha, BatalhaParticipante, Voto, CampeonatoParticipante, Usuario, Campeonato } = require('../models');
const { Op } = require('sequelize');

class BattleController {
  // Create a new manual battle
  async create(req, res) {
    try {
      const { campeonato_id, fase, bracket_slot, competidores_ids } = req.body;

      const batalha = await Batalha.create({
        campeonato_id,
        fase: fase || 'chaves',
        status: 'pendente',
        bracket_slot
      });

      if (competidores_ids && competidores_ids.length > 0) {
        for (const uid of competidores_ids) {
          await BatalhaParticipante.create({
            batalha_id: batalha.id,
            usuario_id: uid
          });
        }
      }

      return res.status(201).json(batalha);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao criar batalha.' });
    }
  }

  // Get active battle or battle details
  async getBattle(req, res) {
    try {
      const { id } = req.params;
      const batalha = await Batalha.findByPk(id, {
        include: [
          {
            model: BatalhaParticipante,
            as: 'competidores',
            include: [{ model: Usuario, as: 'dançarino', attributes: ['id', 'nome', 'foto_url'] }]
          },
          {
            model: Voto,
            as: 'votos',
            include: [{ model: Usuario, as: 'jurado', attributes: ['nome'] }]
          }
        ]
      });

      if (!batalha) {
        return res.status(404).json({ error: 'Batalha não encontrada.' });
      }

      return res.json(batalha);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao obter batalha.' });
    }
  }

  // Generate intelligent bracket divisions
  async generateBracket(req, res) {
    try {
      console.log('--- START GENERATE BRACKET ---');
      const { campeonato_id } = req.body;
      console.log('campeonato_id:', campeonato_id);
      const campeonato = await Campeonato.findByPk(campeonato_id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      // Get all registered dancers
      const participantes = await CampeonatoParticipante.findAll({
        where: { campeonato_id, role: { [Op.in]: ['dancer', 'dancarino'] } }
      });

      const bracketSize = campeonato.tamanho_chaveamento; // 4, 8 or 16
      const bypassDancers = participantes.filter(p => p.is_bypass);

      let selectedDancers = [];

      // Check if we have eliminatories
      const hasEliminatory = await Batalha.findOne({
        where: { campeonato_id, fase: 'eliminatoria' }
      });

      if (hasEliminatory) {
        // Calculate average scores in the eliminatories
        const votos = await Voto.findAll({
          include: [
            {
              model: Batalha,
              where: { campeonato_id, fase: 'eliminatoria' }
            },
            {
              model: Usuario,
              as: 'dancarino',
              attributes: ['id', 'nome']
            }
          ]
        });

        const scores = {};
        votos.forEach(v => {
          const dId = v.dancarino_id;
          if (!scores[dId]) {
            scores[dId] = {
              id: dId,
              nome: v.dancarino.nome,
              votosCount: 0,
              totalSum: 0
            };
          }
          scores[dId].votosCount += 1;
          scores[dId].totalSum += parseFloat(v.nota_total);
        });

        const rankedDancers = Object.values(scores).map(s => ({
          usuario_id: s.id,
          nome: s.nome,
          mediaTotal: parseFloat((s.totalSum / s.votosCount).toFixed(2))
        })).sort((a, b) => b.mediaTotal - a.mediaTotal);

        // Take top (bracketSize - bypassCount) from ranked dancers
        const slotsAvailable = Math.max(0, bracketSize - bypassDancers.length);
        const qualifiedDancers = rankedDancers.slice(0, slotsAvailable);

        // Combine bypass and qualified
        selectedDancers = [...bypassDancers.map(d => ({ usuario_id: d.usuario_id, isBypass: true })), ...qualifiedDancers.map(d => ({ usuario_id: d.usuario_id, isBypass: false }))];
      } else {
        // No eliminatories, just seed bypass dancers first, then others up to bracketSize
        const nonBypassDancers = participantes.filter(p => !p.is_bypass);
        const combined = [...bypassDancers, ...nonBypassDancers];
        selectedDancers = combined.slice(0, bracketSize).map(d => ({ usuario_id: d.usuario_id }));
      }

      // Delete existing bracket battles
      const existingBracketBattles = await Batalha.findAll({
        where: { campeonato_id, fase: 'chaves' }
      });
      for (const b of existingBracketBattles) {
        await BatalhaParticipante.destroy({ where: { batalha_id: b.id } });
        await Voto.destroy({ where: { batalha_id: b.id } });
        await b.destroy();
      }

      if (campeonato.formato_disputa === '7_to_smoke') {
        const queueIds = selectedDancers.map(d => d.usuario_id);
        const king = queueIds.length > 0 ? queueIds[0] : null;
        const challenger = queueIds.length > 1 ? queueIds[1] : null;
        
        const initialScores = {};
        queueIds.forEach(id => { initialScores[id] = 0; });

        const battle = await Batalha.create({
          campeonato_id,
          fase: 'chaves',
          status: 'pendente',
          bracket_slot: 1,
          round_atual: 1,
          detalhes: JSON.stringify({
            scores: initialScores,
            queue: queueIds,
            king: king,
            challenger: challenger
          })
        });

        // Add all 7 to Smoke participants to the battle
        for (const competitor of selectedDancers) {
          await BatalhaParticipante.create({
            batalha_id: battle.id,
            usuario_id: competitor.usuario_id
          });
        }

        return res.status(200).json({ message: 'Batalha 7 to Smoke gerada com sucesso!' });
      }

      // Create ALL (bracketSize - 1) battles for full bracket tree upfront
      const createdBattles = [];
      const totalBracketBattles = bracketSize - 1;
      const numBattlesRound1 = bracketSize / 2;

      for (let slotId = 1; slotId <= totalBracketBattles; slotId++) {
        const isRound1 = slotId <= numBattlesRound1;

        const battle = await Batalha.create({
          campeonato_id,
          fase: 'chaves',
          status: 'pendente',
          bracket_slot: slotId,
          round_atual: 1
        });

        // Seed competitors for Round 1
        if (isRound1) {
          const i = slotId - 1;
          const competitor1 = selectedDancers[i];
          const competitor2 = selectedDancers[bracketSize - 1 - i];

          if (competitor1) {
            await BatalhaParticipante.create({
              batalha_id: battle.id,
              usuario_id: competitor1.usuario_id
            });
          }

          if (competitor2) {
            await BatalhaParticipante.create({
              batalha_id: battle.id,
              usuario_id: competitor2.usuario_id
            });
          }
        }

        createdBattles.push(battle);
      }

      // Emit socket event to change telão view and signal update
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${campeonato_id}`).emit('telao_view_changed', { viewMode: 'brackets' });
          io.to(`championship_${campeonato_id}`).emit('participant_updated', {});
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.json({
        message: `Chaveamento de ${bracketSize} vagas configurado com sucesso!`,
        battles: createdBattles
      });
    } catch (error) {
      console.error('GENERATE BRACKET ERROR:', error);
      return res.status(500).json({ error: 'Erro ao gerar chaveamento.', details: error.message });
    }
  }

  // Get scoreboard / standings for eliminatory
  async getEliminatoryScoreboard(req, res) {
    try {
      const { campeonato_id } = req.params;
      
      // Calculate overall average scores for dancers in the eliminatories
      // We query all Votos for battles in this championship where fase = 'eliminatoria'
      const votos = await Voto.findAll({
        include: [
          {
            model: Batalha,
            where: { campeonato_id, fase: 'eliminatoria' }
          },
          {
            model: Usuario,
            as: 'dancarino',
            attributes: ['id', 'nome']
          }
        ]
      });

      // Group and calculate averages
      const scores = {};
      votos.forEach(v => {
        const dId = v.dancarino_id;
        if (!scores[dId]) {
          scores[dId] = {
            id: dId,
            nome: v.dancarino.nome,
            votosCount: 0,
            corpoSum: 0,
            menteSum: 0,
            almaSum: 0,
            totalSum: 0
          };
        }
        scores[dId].votosCount += 1;
        scores[dId].corpoSum += parseFloat(v.nota_corpo);
        scores[dId].menteSum += parseFloat(v.nota_mente);
        scores[dId].almaSum += parseFloat(v.nota_alma);
        scores[dId].totalSum += parseFloat(v.nota_total);
      });

      const scoreboard = Object.values(scores).map(s => ({
        id: s.id,
        nome: s.nome,
        mediaCorpo: (s.corpoSum / s.votosCount).toFixed(2),
        mediaMente: (s.menteSum / s.votosCount).toFixed(2),
        mediaAlma: (s.almaSum / s.votosCount).toFixed(2),
        mediaTotal: (s.totalSum / s.votosCount).toFixed(2),
        votosRecebidos: s.votosCount
      })).sort((a, b) => b.mediaTotal - a.mediaTotal);

      return res.json(scoreboard);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao carregar tabela da eliminatória.' });
    }
  }

  // Calcula o slot pai no chaveamento com fórmula padrão
  // Para N jogadores, slot pai de slot s = floor((s-1)/2) + N/2 + 1
  getParentSlot(slotId, N) {
    return Math.floor((slotId - 1) / 2) + Math.floor(N / 2) + 1;
  }

  // Calcula a pontuação somada por dançarino numa batalha
  async computeWinner(batalha) {
    const votos = await Voto.findAll({ where: { batalha_id: batalha.id } });
    const competidores = await BatalhaParticipante.findAll({ where: { batalha_id: batalha.id } });

    if (competidores.length === 0) return null;

    const pointsPerDancer = {};
    competidores.forEach(c => {
      pointsPerDancer[c.usuario_id] = 0;
    });

    votos.forEach(v => {
      if (pointsPerDancer[v.dancarino_id] !== undefined) {
        pointsPerDancer[v.dancarino_id] += parseFloat(v.nota_total || 0);
      }
    });

    let winnerId = competidores[0].usuario_id;
    let maxPoints = -1;
    Object.keys(pointsPerDancer).forEach(uId => {
      const pts = pointsPerDancer[uId];
      if (pts > maxPoints) {
        maxPoints = pts;
        winnerId = parseInt(uId);
      }
    });

    return { winnerId, maxPoints, pointsPerDancer, competidores };
  }

  // Helper: Advance winner of a bracket battle to next bracket slot
  async advanceBracketWinner(batalha) {
    try {
      if (batalha.fase !== 'chaves' || !batalha.bracket_slot) return null;

      const campeonato = await Campeonato.findByPk(batalha.campeonato_id);
      if (!campeonato) return null;

      const N = campeonato.tamanho_chaveamento || 8;
      const slotId = batalha.bracket_slot;
      const totalSlots = N - 1; // total de batalhas = N - 1

      const result = await this.computeWinner(batalha);
      if (!result) return null;
      const { winnerId } = result;

      // Salvar vencedor na batalha
      if (batalha.vencedor_id !== winnerId) {
        batalha.vencedor_id = winnerId;
        await batalha.save();
      }

      // Se não é a final, avança para o slot pai
      if (slotId < totalSlots) {
        const parentSlotId = this.getParentSlot(slotId, N);

        if (parentSlotId <= totalSlots) {
          const parentBattle = await Batalha.findOne({
            where: { campeonato_id: batalha.campeonato_id, fase: 'chaves', bracket_slot: parentSlotId }
          });

          if (parentBattle) {
            const existing = await BatalhaParticipante.findOne({
              where: { batalha_id: parentBattle.id, usuario_id: winnerId }
            });

            if (!existing) {
              await BatalhaParticipante.create({
                batalha_id: parentBattle.id,
                usuario_id: winnerId
              });
            }
          }
        }
      } else {
        // BATALHA FINAL ENCERRADA! Acionar automático a tela de campeão/pódio no Telão
        const competitorObjects = result.competidores;
        const winnerObj = competitorObjects.find(c => c.usuario_id === winnerId);
        const runnerUpObj = competitorObjects.find(c => c.usuario_id !== winnerId);
        const runnerUpId = runnerUpObj ? runnerUpObj.usuario_id : null;

        const championUser = await Usuario.findByPk(winnerId, { attributes: ['id', 'nome', 'foto_url'] });
        const runnerUpUser = runnerUpId ? await Usuario.findByPk(runnerUpId, { attributes: ['id', 'nome', 'foto_url'] }) : null;

        try {
          const io = req.app.get('io');
          if (io) {
            io.to(`championship_${batalha.campeonato_id}`).emit('champion_crowned', {
              campeonatoId: batalha.campeonato_id,
              champion: championUser,
              runnerUp: runnerUpUser,
              finalBattleId: batalha.id
            });
            io.to(`championship_${batalha.campeonato_id}`).emit('telao_view_changed', {
              viewMode: 'champion',
              activeBattleId: batalha.id
            });
          }
        } catch (wsErr) {
          console.error('Error emitting champion crowned socket event:', wsErr);
        }
      }

      return winnerId;
    } catch (err) {
      console.error('Error advancing bracket winner:', err);
      return null;
    }
  }

  // Sync and advance winners for all closed bracket battles in a championship
  async advanceAllBracketWinners(campeonato_id) {
    try {
      const campeonato = await Campeonato.findByPk(campeonato_id);
      if (!campeonato) return;

      const N = campeonato.tamanho_chaveamento || 8;
      const totalSlots = N - 1;

      // Buscar todas as batalhas do chaveamento ordenadas por slot (menores primeiro)
      const battles = await Batalha.findAll({
        where: { campeonato_id, fase: 'chaves' },
        order: [['bracket_slot', 'ASC']]
      });

      for (const b of battles) {
        if (!b.bracket_slot || b.status !== 'encerrada') continue;

        const result = await this.computeWinner(b);
        if (!result || result.competidores.length < 2) continue;

        const { winnerId } = result;

        // Atualizar vencedor se mudou
        if (b.vencedor_id !== winnerId) {
          b.vencedor_id = winnerId;
          await b.save();
        }

        // Avançar para o slot pai (exceto se for a final)
        const slotId = b.bracket_slot;
        if (slotId < totalSlots) {
          const parentSlotId = this.getParentSlot(slotId, N);

          if (parentSlotId <= totalSlots) {
            const parentBattle = battles.find(pb => pb.bracket_slot === parentSlotId);
            if (parentBattle) {
              const existing = await BatalhaParticipante.findOne({
                where: { batalha_id: parentBattle.id, usuario_id: winnerId }
              });

              if (!existing) {
                await BatalhaParticipante.create({
                  batalha_id: parentBattle.id,
                  usuario_id: winnerId
                });
              }
            }
          }
        }
      }
    } catch (err) {
      console.error('Error advancing all bracket winners:', err);
    }
  }

  // API Route handler for advancing all winners in a championship
  async advanceWinnersRoute(req, res) {
    try {
      const { campeonato_id } = req.params;
      await this.advanceAllBracketWinners(campeonato_id);

      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${campeonato_id}`).emit('participant_updated', {});
          io.to(`championship_${campeonato_id}`).emit('bracket_updated', {});
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.json({ message: 'Vencedores das chaves avançados com sucesso para a próxima fase!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao avançar vencedores das chaves.' });
    }
  }

  // Update battle status (e.g. from active to closed)
  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const batalha = await Batalha.findByPk(id);
      if (!batalha) {
        return res.status(404).json({ error: 'Batalha não encontrada.' });
      }

      batalha.status = status;
      await batalha.save();

      // Automatically advance winner when bracket battle is closed
      if (status === 'encerrada' && batalha.fase === 'chaves') {
        await this.advanceBracketWinner(batalha);
        await this.advanceAllBracketWinners(batalha.campeonato_id);
      }

      // Emit WebSocket event to update clients
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${batalha.campeonato_id}`).emit('participant_updated', {});
          io.to(`championship_${batalha.campeonato_id}`).emit('bracket_updated', {});
          io.to(`championship_${batalha.campeonato_id}`).emit('battle_status_updated', {
            battleId: batalha.id,
            status: status
          });
        }
      } catch (wsErr) {
        console.error('Error emitting socket event on status update:', wsErr);
      }

      return res.json(batalha);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao atualizar status da batalha.' });
    }
  }
  // Reset entire bracket + eliminatories: delete all battles and scores, restart from zero
  async resetBracket(req, res) {
    try {
      const { campeonato_id } = req.params;

      // 1. Find all battles (chaves + eliminatoria) for this championship
      const allBattles = await Batalha.findAll({
        where: { campeonato_id }
      });

      // 2. Delete all votos and participantes linked to those battles
      for (const b of allBattles) {
        await BatalhaParticipante.destroy({ where: { batalha_id: b.id } });
        await Voto.destroy({ where: { batalha_id: b.id } });
        await b.destroy();
      }

      // 3. Reset vencedor_id on all championship participants
      await CampeonatoParticipante.update(
        { is_bypass: false },
        { where: { campeonato_id, role: { [Op.in]: ['dancer', 'dancarino'] } } }
      );

      // 4. Notify all connected clients via WebSocket
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${campeonato_id}`).emit('participant_updated', {});
          io.to(`championship_${campeonato_id}`).emit('bracket_updated', {});
          io.to(`championship_${campeonato_id}`).emit('telao_view_changed', { viewMode: 'brackets' });
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.json({ message: 'Chaveamento resetado com sucesso! Todas as batalhas e votos foram removidos.' });
    } catch (error) {
      console.error('RESET BRACKET ERROR:', error);
      return res.status(500).json({ error: 'Erro ao resetar o chaveamento.', details: error.message });
    }
  }
}

module.exports = new BattleController();
