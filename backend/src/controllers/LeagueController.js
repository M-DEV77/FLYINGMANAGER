const { Liga, LigaCampeonato, LigaPontuacao, Campeonato, Usuario, sequelize } = require('../models');

class LeagueController {
  // Criar liga (apenas creator)
  async create(req, res) {
    try {
      const { nome, descricao, data_inicio, data_fim, arte_url } = req.body;

      if (!nome) {
        return res.status(400).json({ error: 'Nome da liga é obrigatório.' });
      }

      const liga = await Liga.create({
        nome,
        descricao,
        criador_id: req.user.id,
        data_inicio,
        data_fim,
        arte_url
      });

      return res.status(201).json(liga);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao criar liga.' });
    }
  }

  // Listar todas as ligas
  async list(req, res) {
    try {
      // Superadmin vê todas; criador vê apenas as suas
      const where = req.user.role === 'superadmin' ? {} : { criador_id: req.user.id };
      const ligas = await Liga.findAll({
        where,
        include: [
          {
            model: Usuario,
            as: 'criadorLiga',
            attributes: ['id', 'nome', 'email']
          },
          {
            model: LigaCampeonato,
            as: 'campeonatosVinculados',
            attributes: ['id', 'campeonato_id']
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      return res.json(ligas);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar ligas.' });
    }
  }

  // Detalhes da liga com campeonatos e ranking
  async getDetails(req, res) {
    try {
      const { id } = req.params;

      const liga = await Liga.findByPk(id, {
        include: [
          {
            model: Usuario,
            as: 'criadorLiga',
            attributes: ['id', 'nome', 'email']
          },
          {
            model: LigaCampeonato,
            as: 'campeonatosVinculados',
            include: [{
              model: Campeonato,
              attributes: ['id', 'nome', 'data', 'local', 'tipo_danca', 'status', 'arte_url']
            }]
          },
          {
            model: LigaPontuacao,
            as: 'pontuacoes',
            include: [
              {
                model: Usuario,
                as: 'dancarinoLiga',
                attributes: ['id', 'nome', 'nome_artistico', 'foto_url', 'crew_grupo']
              },
              {
                model: Campeonato,
                attributes: ['id', 'nome']
              }
            ]
          }
        ]
      });

      if (!liga) {
        return res.status(404).json({ error: 'Liga não encontrada.' });
      }

      return res.json(liga);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao carregar detalhes da liga.' });
    }
  }

  // Atualizar liga
  async update(req, res) {
    try {
      const { id } = req.params;
      const { nome, descricao, data_inicio, data_fim, arte_url, status } = req.body;

      const liga = await Liga.findByPk(id);
      if (!liga) {
        return res.status(404).json({ error: 'Liga não encontrada.' });
      }

      if (liga.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Sem permissão para alterar esta liga.' });
      }

      if (nome !== undefined) liga.nome = nome;
      if (descricao !== undefined) liga.descricao = descricao;
      if (data_inicio !== undefined) liga.data_inicio = data_inicio;
      if (data_fim !== undefined) liga.data_fim = data_fim;
      if (arte_url !== undefined) liga.arte_url = arte_url;
      if (status !== undefined) liga.status = status;

      await liga.save();
      return res.json({ message: 'Liga atualizada com sucesso!', liga });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao atualizar liga.' });
    }
  }

  // Excluir liga
  async delete(req, res) {
    try {
      const { id } = req.params;

      const liga = await Liga.findByPk(id);
      if (!liga) {
        return res.status(404).json({ error: 'Liga não encontrada.' });
      }

      // Superadmin pode deletar qualquer liga; demais só o próprio criador
      if (req.user.role !== 'superadmin' && liga.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Sem permissão para excluir esta liga.' });
      }

      await LigaPontuacao.destroy({ where: { liga_id: id } });
      await LigaCampeonato.destroy({ where: { liga_id: id } });
      await liga.destroy();

      return res.json({ message: 'Liga excluída com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao excluir liga.' });
    }
  }

  // Adicionar campeonato à liga
  async addChampionship(req, res) {
    try {
      const { id } = req.params; // liga_id
      const { campeonato_id } = req.body;

      const liga = await Liga.findByPk(id);
      if (!liga) {
        return res.status(404).json({ error: 'Liga não encontrada.' });
      }

      if (liga.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Sem permissão para alterar esta liga.' });
      }

      const campeonato = await Campeonato.findByPk(campeonato_id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      // Verificar se já está vinculado
      const jaVinculado = await LigaCampeonato.findOne({
        where: { liga_id: id, campeonato_id }
      });
      if (jaVinculado) {
        return res.status(400).json({ error: 'Este campeonato já está vinculado a esta liga.' });
      }

      const link = await LigaCampeonato.create({
        liga_id: id,
        campeonato_id
      });

      return res.status(201).json({
        message: `Campeonato "${campeonato.nome}" adicionado à liga "${liga.nome}"!`,
        link
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao adicionar campeonato à liga.' });
    }
  }

  // Remover campeonato da liga
  async removeChampionship(req, res) {
    try {
      const { id, campId } = req.params;

      const liga = await Liga.findByPk(id);
      if (!liga) {
        return res.status(404).json({ error: 'Liga não encontrada.' });
      }

      if (liga.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Sem permissão para alterar esta liga.' });
      }

      const deleted = await LigaCampeonato.destroy({
        where: { liga_id: id, campeonato_id: campId }
      });

      if (deleted === 0) {
        return res.status(404).json({ error: 'Campeonato não está vinculado a esta liga.' });
      }

      // Remover pontuações associadas
      await LigaPontuacao.destroy({
        where: { liga_id: id, campeonato_id: campId }
      });

      return res.json({ message: 'Campeonato removido da liga com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao remover campeonato da liga.' });
    }
  }

  // Ranking acumulado da liga
  async getRanking(req, res) {
    try {
      const { id } = req.params;

      const liga = await Liga.findByPk(id);
      if (!liga) {
        return res.status(404).json({ error: 'Liga não encontrada.' });
      }

      // Agregar pontos por dançarino
      const ranking = await LigaPontuacao.findAll({
        where: { liga_id: id },
        attributes: [
          'usuario_id',
          [sequelize.fn('SUM', sequelize.col('pontos')), 'total_pontos'],
          [sequelize.fn('COUNT', sequelize.col('campeonato_id')), 'campeonatos_participados']
        ],
        include: [{
          model: Usuario,
          as: 'dancarinoLiga',
          attributes: ['id', 'nome', 'nome_artistico', 'foto_url', 'crew_grupo']
        }],
        group: ['usuario_id', 'dancarinoLiga.id'],
        order: [[sequelize.fn('SUM', sequelize.col('pontos')), 'DESC']]
      });

      return res.json(ranking);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao gerar ranking da liga.' });
    }
  }

  // Registrar pontos de um dançarino
  async registerPoints(req, res) {
    try {
      const { id } = req.params; // liga_id
      const { usuario_id, campeonato_id, pontos, colocacao } = req.body;

      const liga = await Liga.findByPk(id);
      if (!liga) {
        return res.status(404).json({ error: 'Liga não encontrada.' });
      }

      if (liga.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Sem permissão para registrar pontos nesta liga.' });
      }

      // Verificar se campeonato está na liga
      const ligaCamp = await LigaCampeonato.findOne({
        where: { liga_id: id, campeonato_id }
      });
      if (!ligaCamp) {
        return res.status(400).json({ error: 'Este campeonato não pertence a esta liga.' });
      }

      // Verificar se já existe registro
      const existente = await LigaPontuacao.findOne({
        where: { liga_id: id, usuario_id, campeonato_id }
      });

      if (existente) {
        existente.pontos = pontos;
        existente.colocacao = colocacao || null;
        await existente.save();
        return res.json({ message: 'Pontuação atualizada!', pontuacao: existente });
      }

      const pontuacao = await LigaPontuacao.create({
        liga_id: id,
        usuario_id,
        campeonato_id,
        pontos,
        colocacao: colocacao || null
      });

      return res.status(201).json({ message: 'Pontuação registrada!', pontuacao });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao registrar pontos.' });
    }
  }
}

module.exports = new LeagueController();
