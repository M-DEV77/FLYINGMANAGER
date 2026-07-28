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

      // Create first round of bracket battles
      const createdBattles = [];
      const numBattlesRound1 = bracketSize / 2;

      for (let i = 0; i < numBattlesRound1; i++) {
        const slotId = i + 1;
        const battle = await Batalha.create({
          campeonato_id,
          fase: 'chaves',
          status: 'pendente',
          bracket_slot: slotId,
          round_atual: 1
        });

        // Seed competitors: Seed i vs Seed (bracketSize - 1 - i)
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

      // Emit WebSocket event to update clients
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${batalha.campeonato_id}`).emit('participant_updated', {});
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
}

module.exports = new BattleController();
