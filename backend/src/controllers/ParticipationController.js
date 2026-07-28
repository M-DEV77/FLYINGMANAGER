const { SolicitacaoParticipacao, Campeonato, CampeonatoParticipante, Usuario, sequelize } = require('../models');
const { Op } = require('sequelize');

class ParticipationController {
  // Dançarino solicita participação em um campeonato
  async requestParticipation(req, res) {
    try {
      const { id } = req.params; // campeonato_id
      const { mensagem } = req.body;
      const userId = req.user.id;

      // Verificar se campeonato existe
      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      // Verificar se campeonato está aberto
      if (campeonato.status !== 'aberto') {
        return res.status(400).json({ error: 'Este campeonato não está aceitando inscrições no momento.' });
      }

      // Verificar se já é participante
      const jaParticipa = await CampeonatoParticipante.findOne({
        where: { campeonato_id: id, usuario_id: userId }
      });
      if (jaParticipa) {
        return res.status(400).json({ error: 'Você já está participando deste campeonato.' });
      }

      // Verificar se já existe solicitação pendente
      const solicitacaoExistente = await SolicitacaoParticipacao.findOne({
        where: {
          campeonato_id: id,
          usuario_id: userId,
          tipo: 'solicitacao',
          status: 'pendente'
        }
      });
      if (solicitacaoExistente) {
        return res.status(400).json({ error: 'Você já possui uma solicitação pendente para este campeonato.' });
      }

      const solicitacao = await SolicitacaoParticipacao.create({
        campeonato_id: id,
        usuario_id: userId,
        tipo: 'solicitacao',
        status: 'pendente',
        mensagem: mensagem || null
      });

      // Emit WS event para o criador
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${id}`).emit('new_participation_request', {
            solicitacaoId: solicitacao.id,
            campeonatoId: id
          });
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.status(201).json({
        message: 'Solicitação de participação enviada com sucesso!',
        solicitacao
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao solicitar participação.' });
    }
  }

  // Criador convida um usuário para o campeonato
  async inviteUser(req, res) {
    try {
      const { id } = req.params; // campeonato_id
      const { usuario_id, email, mensagem } = req.body;

      // Verificar se campeonato existe e pertence ao criador
      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }
      if (campeonato.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Sem permissão para convidar para este campeonato.' });
      }

      // Encontrar usuário por id ou email
      let user;
      if (usuario_id) {
        user = await Usuario.findByPk(usuario_id);
      } else if (email) {
        user = await Usuario.findOne({ where: { email } });
      }

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      // Verificar se já é participante
      const jaParticipa = await CampeonatoParticipante.findOne({
        where: { campeonato_id: id, usuario_id: user.id }
      });
      if (jaParticipa) {
        return res.status(400).json({ error: 'Este usuário já é participante deste campeonato.' });
      }

      // Verificar se já existe convite pendente
      const conviteExistente = await SolicitacaoParticipacao.findOne({
        where: {
          campeonato_id: id,
          usuario_id: user.id,
          tipo: 'convite',
          status: 'pendente'
        }
      });
      if (conviteExistente) {
        return res.status(400).json({ error: 'Já existe um convite pendente para este usuário.' });
      }

      const convite = await SolicitacaoParticipacao.create({
        campeonato_id: id,
        usuario_id: user.id,
        tipo: 'convite',
        status: 'pendente',
        mensagem: mensagem || null
      });

      return res.status(201).json({
        message: `Convite enviado para ${user.nome}!`,
        convite
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao enviar convite.' });
    }
  }

  // Criador convida TODOS os usuários cadastrados
  async inviteAllUsers(req, res) {
    try {
      const { id } = req.params; // campeonato_id

      // Verificar se campeonato existe e pertence ao criador
      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }
      if (campeonato.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Sem permissão para convidar para este campeonato.' });
      }

      // Buscar todos os usuários que NÃO são o criador
      const usuarios = await Usuario.findAll({
        where: {
          id: { [Op.ne]: req.user.id }
        },
        attributes: ['id', 'nome', 'email']
      });

      // Buscar participantes existentes e convites/solicitações pendentes
      const participantesExistentes = await CampeonatoParticipante.findAll({
        where: { campeonato_id: id },
        attributes: ['usuario_id']
      });
      const idsParticipantes = participantesExistentes.map(p => p.usuario_id);

      const convitesExistentes = await SolicitacaoParticipacao.findAll({
        where: {
          campeonato_id: id,
          status: 'pendente'
        },
        attributes: ['usuario_id']
      });
      const idsConvitesExistentes = convitesExistentes.map(c => c.usuario_id);

      // Filtrar usuários que não são participantes nem têm convite pendente
      const usuariosParaConvidar = usuarios.filter(u =>
        !idsParticipantes.includes(u.id) && !idsConvitesExistentes.includes(u.id)
      );

      // Criar convites em batch
      const convites = await SolicitacaoParticipacao.bulkCreate(
        usuariosParaConvidar.map(u => ({
          campeonato_id: id,
          usuario_id: u.id,
          tipo: 'convite',
          status: 'pendente',
          mensagem: `Você foi convidado para o campeonato ${campeonato.nome}!`
        }))
      );

      return res.status(201).json({
        message: `${convites.length} convites enviados com sucesso!`,
        total_convidados: convites.length,
        total_ja_participantes: idsParticipantes.length,
        total_ja_convidados: idsConvitesExistentes.length
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao enviar convites.' });
    }
  }

  // Criador responde a uma solicitação (aprovar/rejeitar)
  async respondRequest(req, res) {
    try {
      const { requestId } = req.params;
      const { status } = req.body; // 'aprovado' ou 'rejeitado'

      if (!['aprovado', 'rejeitado'].includes(status)) {
        return res.status(400).json({ error: 'Status deve ser "aprovado" ou "rejeitado".' });
      }

      const solicitacao = await SolicitacaoParticipacao.findByPk(requestId, {
        include: [{ model: Campeonato }]
      });
      if (!solicitacao) {
        return res.status(404).json({ error: 'Solicitação não encontrada.' });
      }

      // Verificar se o criador é dono do campeonato (para solicitações)
      // Ou se o próprio usuário está respondendo (para convites)
      if (solicitacao.tipo === 'solicitacao') {
        if (solicitacao.Campeonato.criador_id !== req.user.id) {
          return res.status(403).json({ error: 'Sem permissão para responder esta solicitação.' });
        }
      } else if (solicitacao.tipo === 'convite') {
        if (solicitacao.usuario_id !== req.user.id) {
          return res.status(403).json({ error: 'Sem permissão para responder este convite.' });
        }
      }

      if (solicitacao.status !== 'pendente') {
        return res.status(400).json({ error: 'Esta solicitação já foi respondida.' });
      }

      solicitacao.status = status;
      await solicitacao.save();

      // Se aprovado, adicionar como participante
      if (status === 'aprovado') {
        // Verificar se já não é participante
        const jaParticipa = await CampeonatoParticipante.findOne({
          where: {
            campeonato_id: solicitacao.campeonato_id,
            usuario_id: solicitacao.usuario_id
          }
        });

        if (!jaParticipa) {
          const user = await Usuario.findByPk(solicitacao.usuario_id);
          await CampeonatoParticipante.create({
            campeonato_id: solicitacao.campeonato_id,
            usuario_id: solicitacao.usuario_id,
            role: (user.role === 'creator' || !user.role || user.role === 'dancer') ? 'dancarino' : user.role,
            status_cadastro: 'pendente',
            apelido: user.apelido || null,
            nome_artistico: user.nome_artistico || null,
            crew_grupo: user.crew_grupo || null,
            idade: user.idade || null,
            resumo_artistico: user.resumo_artistico || null,
            altura: user.altura || null,
            peso: user.peso || null,
            nacionalidade: user.nacionalidade || null
          });
        }

        // Emit WS event
        try {
          const io = req.app.get('io');
          if (io) {
            io.to(`championship_${solicitacao.campeonato_id}`).emit('participant_updated', {});
          }
        } catch (wsErr) {
          console.error(wsErr);
        }
      }

      return res.json({
        message: status === 'aprovado' ? 'Solicitação aprovada!' : 'Solicitação rejeitada.',
        solicitacao
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao responder solicitação.' });
    }
  }

  // Listar solicitações/convites de um campeonato (para o criador)
  async listRequests(req, res) {
    try {
      const { id } = req.params; // campeonato_id

      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      // Criador pode ver tudo, participante só os próprios
      const where = { campeonato_id: id };
      if (campeonato.criador_id !== req.user.id) {
        where.usuario_id = req.user.id;
      }

      const solicitacoes = await SolicitacaoParticipacao.findAll({
        where,
        include: [{
          model: Usuario,
          as: 'solicitante',
          attributes: ['id', 'nome', 'email', 'foto_url', 'nome_artistico', 'crew_grupo', 'role']
        }],
        order: [['createdAt', 'DESC']]
      });

      return res.json(solicitacoes);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar solicitações.' });
    }
  }

  // Listar convites do dançarino logado
  async listMyInvites(req, res) {
    try {
      const solicitacoes = await SolicitacaoParticipacao.findAll({
        where: {
          usuario_id: req.user.id,
          tipo: 'convite'
        },
        include: [{
          model: Campeonato,
          attributes: ['id', 'nome', 'data', 'local', 'tipo_danca', 'status', 'arte_url']
        }],
        order: [['createdAt', 'DESC']]
      });

      return res.json(solicitacoes);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar convites.' });
    }
  }
}

module.exports = new ParticipationController();
