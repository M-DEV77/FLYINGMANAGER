const { Campeonato, Sponsor, CampeonatoPatrocinador, CampeonatoParticipante, Usuario, Batalha, BatalhaParticipante, Voto, CampeonatoPermissao, sequelize } = require('../models');
const { Op } = require('sequelize');

// Helper independente de contexto (this) para checar permissões
async function checkHasPermission(user, campeonatoOrId) {
  if (!user) return false;
  if (user.role === 'superadmin') return true;
  const championship = typeof campeonatoOrId === 'object' ? campeonatoOrId : await Campeonato.findByPk(campeonatoOrId);
  if (!championship) return false;
  if (championship.criador_id === user.id) return true;

  const perm = await CampeonatoPermissao.findOne({
    where: { campeonato_id: championship.id, usuario_id: user.id }
  });
  return !!perm;
}

class ChampionshipController {
  // Helper para checar se o usuário é o criador, superadmin ou possui permissão de gerenciamento
  async hasPermission(user, campeonatoOrId) {
    return checkHasPermission(user, campeonatoOrId);
  }

  // Create Championship
  async create(req, res) {
    try {
      // Checar limite de tamanho de chaveamento pelo plano do usuário
      if (req.user.role !== 'superadmin') {
        const userObj = await Usuario.findByPk(req.user.id);
        const reqTamanho = parseInt(req.body.tamanho_chaveamento) || 8;
        const maxPermitido = userObj ? (userObj.plano_max_chaveamento || 4) : 4;

        if (reqTamanho > maxPermitido) {
          return res.status(403).json({
            error: `Seu plano atual permite chaveamento máximo de ${maxPermitido}. Solicite a liberação de um novo plano ao Super Admin para criar um chaveamento de tamanho ${reqTamanho}.`
          });
        }
      }

      const data = { ...req.body, criador_id: req.user.id };
      const campeonato = await Campeonato.create(data);
      return res.status(201).json(campeonato);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao criar campeonato.' });
    }
  }

  // List all championships of the logged user
  async list(req, res) {
    try {
      if (req.user.role === 'superadmin') {
        // Superadmin vê todos os campeonatos
        const campeonatos = await Campeonato.findAll({
          include: [{ model: Usuario, as: 'criador', attributes: ['id', 'nome', 'email'] }],
          order: [['data', 'DESC']]
        });
        return res.json(campeonatos);
      } else {
        // Buscar IDs de campeonatos onde o usuário tem permissão concedida
        const permissoes = await CampeonatoPermissao.findAll({
          where: { usuario_id: req.user.id },
          attributes: ['campeonato_id']
        });
        const idsPermitidos = permissoes.map(p => p.campeonato_id);

        const participacoes = await CampeonatoParticipante.findAll({
          where: { usuario_id: req.user.id }
        });
        const participacaoMap = {};
        participacoes.forEach(p => {
          participacaoMap[p.campeonato_id] = p;
        });
        const idsParticipando = participacoes.map(p => p.campeonato_id);

        const idsTodos = Array.from(new Set([...idsPermitidos, ...idsParticipando]));

        const campeonatos = await Campeonato.findAll({
          where: {
            [Op.or]: [
              { criador_id: req.user.id },
              { id: { [Op.in]: idsTodos } }
            ]
          },
          include: [{ model: Usuario, as: 'criador', attributes: ['id', 'nome', 'email'] }],
          order: [['data', 'DESC']]
        });

        const result = campeonatos.map(c => {
          const json = c.toJSON();
          const part = participacaoMap[c.id];
          if (part) {
            json.role_participante = part.role;
            json.status_cadastro = part.status_cadastro;
            json.participante_id = part.id;
          }
          return json;
        });

        return res.json(result);
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar campeonatos.' });
    }
  }

  // List ALL championships for public/Telão/viewers
  async listAll(req, res) {
    try {
      const campeonatos = await Campeonato.findAll({
        include: [{ model: Usuario, as: 'criador', attributes: ['id', 'nome', 'email'] }],
        order: [['data', 'DESC']]
      });

      if (!req.user) {
        return res.json(campeonatos);
      }

      const { SolicitacaoParticipacao } = require('../models');

      const participacoes = await CampeonatoParticipante.findAll({
        where: { usuario_id: req.user.id }
      });
      const participacaoMap = {};
      participacoes.forEach(p => {
        participacaoMap[p.campeonato_id] = p;
      });

      const solicitacoes = await SolicitacaoParticipacao.findAll({
        where: { usuario_id: req.user.id }
      });
      const solicitacaoMap = {};
      solicitacoes.forEach(s => {
        solicitacaoMap[s.campeonato_id] = s.status;
      });

      const result = campeonatos.map(c => {
        const json = c.toJSON();
        const part = participacaoMap[c.id];
        if (part) {
          json.ja_participa = true;
          json.role_participante = part.role;
          json.status_cadastro = part.status_cadastro;
          json.participante_id = part.id;
        } else {
          json.ja_participa = false;
        }
        if (solicitacaoMap[c.id]) {
          json.status_solicitacao = solicitacaoMap[c.id];
        }
        return json;
      });

      return res.json(result);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar campeonatos.' });
    }
  }

  // Get Championship details with all associations
  async getDetails(req, res) {
    try {
      const { id } = req.params;
      const campeonato = await Campeonato.findByPk(id, {
        include: [
          { model: Usuario, as: 'criador', attributes: ['id', 'nome', 'email'] },
          {
            model: CampeonatoPatrocinador,
            as: 'patrocinadoresVinculados',
            include: [{ model: Sponsor, as: 'detalhesSponsor' }]
          },
          {
            model: CampeonatoParticipante,
            as: 'participantes',
            include: [{ model: Usuario, as: 'detalhesUsuario', attributes: { exclude: ['senha_hash'] } }]
          },
          {
            model: Batalha,
            as: 'batalhas',
            include: [
              {
                model: BatalhaParticipante,
                as: 'competidores',
                include: [{ model: Usuario, as: 'dançarino', attributes: { exclude: ['senha_hash'] } }]
              },
              {
                model: Voto,
                as: 'votos',
                include: [
                  { model: Usuario, as: 'jurado', attributes: ['id', 'nome'] },
                  { model: Usuario, as: 'dancarino', attributes: ['id', 'nome', 'nome_artistico'] }
                ]
              }
            ]
          }
        ]
      });

      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      // Buscar patrocinadores Master Globais
      let masterSponsors = [];
      try {
        masterSponsors = await Sponsor.findAll({ where: { is_master: true } });
      } catch (_) {}

      // Obter IP local da máquina para links QR Code
      const os = require('os');
      const networkInterfaces = os.networkInterfaces();
      let localIp = 'localhost';
      for (const interfaceName in networkInterfaces) {
        for (const net of networkInterfaces[interfaceName]) {
          if (net.family === 'IPv4' && !net.internal) {
            localIp = net.address;
            break;
          }
        }
      }

      const campData = campeonato.toJSON();
      campData.masterSponsors = masterSponsors;
      campData.localIp = localIp;

      return res.json(campData);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao carregar detalhes do campeonato.' });
    }
  }

  // Add Sponsor to Championship
  async addSponsor(req, res) {
    try {
      const { id } = req.params; // campeonato_id
      const { nome_social, logo_url, link_social, tipo_apoio, valor_apoio, descricao_ajuda } = req.body;

      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      if (!(await checkHasPermission(req.user, campeonato))) {
        return res.status(403).json({ error: 'Sem permissão para adicionar patrocinadores a este campeonato.' });
      }

      if (!nome_social) {
        return res.status(400).json({ error: 'Nome do patrocinador é obrigatório.' });
      }

      const numericValor = parseFloat(valor_apoio);

      // Create sponsor first
      const sponsor = await Sponsor.create({
        nome_social,
        logo_url: logo_url || null,
        link_social: link_social || null
      });

      // Link sponsor to championship
      const link = await CampeonatoPatrocinador.create({
        campeonato_id: id,
        sponsor_id: sponsor.id,
        tipo_apoio: tipo_apoio || 'Financeiro',
        valor_apoio: isNaN(numericValor) ? 0.00 : numericValor,
        descricao_ajuda: descricao_ajuda || null
      });

      return res.status(201).json({ sponsor, link });
    } catch (error) {
      console.error('[addSponsor]', error);
      return res.status(500).json({ error: 'Erro ao adicionar patrocinador.', detail: error.message });
    }
  }

  // Update Sponsor of Championship
  async updateSponsor(req, res) {
    try {
      const { id, linkId } = req.params;
      const { nome_social, logo_url, link_social, tipo_apoio, valor_apoio, descricao_ajuda } = req.body;

      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      if (!(await checkHasPermission(req.user, campeonato))) {
        return res.status(403).json({ error: 'Sem permissão para alterar patrocinadores deste campeonato.' });
      }

      const link = await CampeonatoPatrocinador.findOne({
        where: { id: linkId, campeonato_id: id }
      });
      if (!link) {
        return res.status(404).json({ error: 'Patrocinador vinculado não encontrado.' });
      }

      const numericValor = parseFloat(valor_apoio);

      if (tipo_apoio !== undefined) link.tipo_apoio = tipo_apoio;
      if (valor_apoio !== undefined) link.valor_apoio = isNaN(numericValor) ? 0.00 : numericValor;
      if (descricao_ajuda !== undefined) link.descricao_ajuda = descricao_ajuda;
      await link.save();

      const sponsor = await Sponsor.findByPk(link.sponsor_id);
      if (sponsor) {
        if (nome_social !== undefined) sponsor.nome_social = nome_social;
        if (logo_url !== undefined) sponsor.logo_url = logo_url;
        if (link_social !== undefined) sponsor.link_social = link_social;
        await sponsor.save();
      }

      return res.json({ message: 'Patrocinador atualizado com sucesso!', sponsor, link });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao atualizar patrocinador.' });
    }
  }

  // Delete Sponsor from Championship
  async deleteSponsor(req, res) {
    try {
      const { id, linkId } = req.params;

      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      if (!(await checkHasPermission(req.user, campeonato))) {
        return res.status(403).json({ error: 'Sem permissão para remover patrocinadores deste campeonato.' });
      }

      const link = await CampeonatoPatrocinador.findOne({
        where: { id: linkId, campeonato_id: id }
      });
      if (!link) {
        return res.status(404).json({ error: 'Patrocinador vinculado não encontrado.' });
      }

      await link.destroy();

      const otherLinks = await CampeonatoPatrocinador.count({ where: { sponsor_id: sponsorId } });
      if (otherLinks === 0) {
        await Sponsor.destroy({ where: { id: sponsorId } });
      }

      return res.json({ message: 'Patrocinador removido com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao excluir patrocinador.' });
    }
  }

  // Permissões do Campeonato (Collaborators)
  async getPermissions(req, res) {
    try {
      const { id } = req.params;
      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      if (!(await checkHasPermission(req.user, campeonato))) {
        return res.status(403).json({ error: 'Sem permissão para visualizar colaboradores deste campeonato.' });
      }

      const permissoes = await CampeonatoPermissao.findAll({
        where: { campeonato_id: id },
        include: [{ model: Usuario, as: 'usuarioPermitido', attributes: ['id', 'nome', 'email', 'foto_url'] }]
      });

      return res.json(permissoes);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar permissões do campeonato.' });
    }
  }

  async addPermission(req, res) {
    try {
      const { id } = req.params;
      const { email } = req.body;

      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      if (req.user.role !== 'superadmin' && campeonato.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Somente o criador do campeonato pode conceder permissões.' });
      }

      if (!email) {
        return res.status(400).json({ error: 'E-mail do usuário é obrigatório.' });
      }

      const usuarioParaPermitir = await Usuario.findOne({ where: { email } });
      if (!usuarioParaPermitir) {
        return res.status(404).json({ error: 'Usuário com este e-mail não encontrado.' });
      }

      if (usuarioParaPermitir.id === campeonato.criador_id) {
        return res.status(400).json({ error: 'O criador do campeonato já possui acesso total.' });
      }

      const [perm, created] = await CampeonatoPermissao.findOrCreate({
        where: { campeonato_id: id, usuario_id: usuarioParaPermitir.id },
        defaults: { permissao: 'gerenciar' }
      });

      if (!created) {
        return res.status(400).json({ error: 'Este usuário já possui permissão de gerenciamento neste campeonato.' });
      }

      const permCompleta = await CampeonatoPermissao.findByPk(perm.id, {
        include: [{ model: Usuario, as: 'usuarioPermitido', attributes: ['id', 'nome', 'email', 'foto_url'] }]
      });

      return res.status(201).json({ message: 'Permissão concedida com sucesso!', permissao: permCompleta });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao conceder permissão.' });
    }
  }

  async removePermission(req, res) {
    try {
      const { id, userId } = req.params;

      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      if (req.user.role !== 'superadmin' && campeonato.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Somente o criador do campeonato pode revogar permissões.' });
      }

      const perm = await CampeonatoPermissao.findOne({
        where: { campeonato_id: id, usuario_id: userId }
      });

      if (!perm) {
        return res.status(404).json({ error: 'Permissão não encontrada.' });
      }

      await perm.destroy();
      return res.json({ message: 'Permissão revogada com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao revogar permissão.' });
    }
  }

  // Add Participant to Championship (invitation or creator addition)
  async addParticipant(req, res) {
    try {
      const { id } = req.params; // campeonato_id
      const { email, role, sub_role, cache_valor, status_pagamento, apelido, nome_artistico, crew_grupo, idade, resumo_artistico, altura, peso, nacionalidade, foto_url } = req.body;

      if (!email || !role) {
        return res.status(400).json({ error: 'E-mail e papel são obrigatórios.' });
      }

      // Find user by email
      let user = await Usuario.findOne({ where: { email } });
      let isNewUser = false;

      if (!user) {
        // Create pre-user with random password (they will complete register later)
        const passwordTemp = Math.random().toString(36).slice(-8);
        const bcrypt = require('bcryptjs');
        const salt = await bcrypt.genSalt(10);
        const senha_hash = await bcrypt.hash(passwordTemp, salt);

        user = await Usuario.create({
          nome: nome_artistico || email.split('@')[0],
          email,
          senha_hash,
          role,
          foto_url: foto_url || null
        });
        isNewUser = true;
      } else {
        if (foto_url) {
          user.foto_url = foto_url;
          await user.save();
        }
      }

      // Check if already in this championship
      const existingParticipant = await CampeonatoParticipante.findOne({
        where: { campeonato_id: id, usuario_id: user.id }
      });

      if (existingParticipant) {
        return res.status(400).json({ error: 'Este participante já está vinculado a este campeonato.' });
      }

      // Copiar perfil global do usuário como valores iniciais (se existirem)
      // Campos passados explicitamente têm prioridade sobre o perfil global
      const link = await CampeonatoParticipante.create({
        campeonato_id: id,
        usuario_id: user.id,
        role,
        sub_role,
        status_cadastro: 'pendente',
        cache_valor: cache_valor || 0.00,
        status_pagamento: status_pagamento || (role === 'dancer' ? 'Pendente' : 'Pendente'),
        apelido: apelido || user.apelido || null,
        nome_artistico: nome_artistico || user.nome_artistico || null,
        crew_grupo: crew_grupo || user.crew_grupo || null,
        idade: idade || user.idade || null,
        resumo_artistico: resumo_artistico || user.resumo_artistico || null,
        altura: altura || user.altura || null,
        peso: peso || user.peso || null,
        nacionalidade: nacionalidade || user.nacionalidade || null
      });

      // Emit WS event
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${id}`).emit('participant_updated', { participantId: link.id });
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.status(201).json({ user, link, tempPassword: isNewUser ? 'Enviado por QR link' : null });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao adicionar participante.' });
    }
  }

  // Complete Cadastro via QR link (for dancers, DJs, MCs, Judges)
  async completeRegistration(req, res) {
    try {
      const { participantId } = req.params;
      const { senha, apelido, nome_artistico, crew_grupo, idade, resumo_artistico, altura, peso, nacionalidade, nome, telefone, endereco, foto_url } = req.body;

      const participant = await CampeonatoParticipante.findByPk(participantId);
      if (!participant) {
        return res.status(404).json({ error: 'Participante não encontrado.' });
      }

      const user = await Usuario.findByPk(participant.usuario_id);
      if (!user) {
        return res.status(404).json({ error: 'Usuário correspondente não encontrado.' });
      }

      // Update User password and details
      if (senha) {
        const bcrypt = require('bcryptjs');
        const salt = await bcrypt.genSalt(10);
        user.senha_hash = await bcrypt.hash(senha, salt);
      }
      if (nome) user.nome = nome;
      if (telefone) user.telefone = telefone;
      if (endereco) user.endereco = endereco;
      if (foto_url !== undefined) user.foto_url = foto_url;

      // Salvar perfil artístico no Usuario (perfil global unificado)
      if (apelido !== undefined) user.apelido = apelido;
      if (nome_artistico !== undefined) user.nome_artistico = nome_artistico;
      if (crew_grupo !== undefined) user.crew_grupo = crew_grupo;
      if (idade !== undefined) user.idade = idade ? parseInt(idade) : null;
      if (resumo_artistico !== undefined) user.resumo_artistico = resumo_artistico;
      if (altura !== undefined) user.altura = altura ? parseFloat(altura) : null;
      if (peso !== undefined) user.peso = peso ? parseFloat(peso) : null;
      if (nacionalidade !== undefined) user.nacionalidade = nacionalidade;
      await user.save();

      // Update Participant profile (override por campeonato)
      participant.status_cadastro = 'concluido';
      if (apelido !== undefined) participant.apelido = apelido;
      if (nome_artistico !== undefined) participant.nome_artistico = nome_artistico;
      if (crew_grupo !== undefined) participant.crew_grupo = crew_grupo;
      if (idade !== undefined) participant.idade = idade ? parseInt(idade) : null;
      if (resumo_artistico !== undefined) participant.resumo_artistico = resumo_artistico;
      if (altura !== undefined) participant.altura = altura ? parseFloat(altura) : null;
      if (peso !== undefined) participant.peso = peso ? parseFloat(peso) : null;
      if (nacionalidade !== undefined) participant.nacionalidade = nacionalidade;
      await participant.save();

      // Generate token so they can log in instantly
      const jwt = require('jsonwebtoken');
      const JWT_SECRET = process.env.JWT_SECRET || 'flyingmanager_secret_key_12345';
      const token = jwt.sign(
        { id: user.id, nome: user.nome, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Emit WebSocket event
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${participant.campeonato_id}`).emit('participant_updated', {
            participantId: participant.id,
            role: participant.role
          });
        }
      } catch (wsErr) {
        console.error('Error emitting ws event:', wsErr);
      }

      return res.json({
        message: 'Cadastro concluído com sucesso!',
        token,
        usuario: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          role: user.role,
          foto_url: user.foto_url
        },
        participant
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao concluir cadastro.' });
    }
  }

  // Toggle is_bypass status of a participant
  async toggleBypass(req, res) {
    try {
      const { participantId } = req.params;
      const participant = await CampeonatoParticipante.findByPk(participantId);
      if (!participant) {
        return res.status(404).json({ error: 'Participante não encontrado.' });
      }

      participant.is_bypass = !participant.is_bypass;
      await participant.save();

      // Emit WS event
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${participant.campeonato_id}`).emit('participant_updated', {
            participantId: participant.id
          });
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.json(participant);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao alternar bypass.' });
    }
  }

  // Divide non-bypass dancers into eliminatory heats of 2 (1x1)
  async generateEliminatory(req, res) {
    try {
      const { id } = req.params; // campeonato_id
      const { Batalha, BatalhaParticipante, Voto } = require('../models');
      const camp = await Campeonato.findByPk(id);
      if (!camp) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      // Fetch all dancers in this tournament who are NOT bypass
      const dancers = await CampeonatoParticipante.findAll({
        where: { campeonato_id: id, role: { [Op.in]: ['dancer', 'dancarino'] }, is_bypass: false }
      });

      if (dancers.length === 0) {
        return res.status(400).json({ error: 'Nenhum dançarino elegível para eliminatórias encontrado.' });
      }

      // Delete existing eliminatory battles for this tournament to avoid duplicates
      const existingBattles = await Batalha.findAll({
        where: { campeonato_id: id, fase: 'eliminatoria' }
      });
      for (const b of existingBattles) {
        await BatalhaParticipante.destroy({ where: { batalha_id: b.id } });
        await Voto.destroy({ where: { batalha_id: b.id } });
        await b.destroy();
      }

      // Group dancers into battles of 2. If odd, the last one has 3 or does solo.
      const createdBattles = [];
      for (let i = 0; i < dancers.length; i += 2) {
        // Create Batalha
        const batalha = await Batalha.create({
          campeonato_id: id,
          fase: 'eliminatoria',
          status: 'pendente',
          round_atual: 1
        });

        // Add first dancer
        await BatalhaParticipante.create({
          batalha_id: batalha.id,
          usuario_id: dancers[i].usuario_id
        });

        // Add second dancer if exists
        if (i + 1 < dancers.length) {
          await BatalhaParticipante.create({
            batalha_id: batalha.id,
            usuario_id: dancers[i + 1].usuario_id
          });
        }

        createdBattles.push(batalha);
      }

      // Emit WebSocket event
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${id}`).emit('telao_view_changed', { viewMode: 'scoreboard' });
          io.to(`championship_${id}`).emit('participant_updated', {});
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.status(201).json({
        message: `${createdBattles.length} batalhas de eliminatória criadas com sucesso!`,
        battles: createdBattles
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao gerar eliminatórias.' });
    }
  }

  // Get Financial Summary for Championship
  async getFinancialSummary(req, res) {
    try {
      const { id } = req.params;
      const campeonato = await Campeonato.findByPk(id);

      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      // 1. Receitas: Patrocínios Financeiros
      const patrocinadores = await CampeonatoPatrocinador.findAll({
        where: { campeonato_id: id, tipo_apoio: 'Financeiro' }
      });
      const receitaPatrocinios = patrocinadores.reduce((sum, p) => sum + parseFloat(p.valor_apoio), 0);

      // 2. Receitas: Inscrições
      const participantes = await CampeonatoParticipante.findAll({
        where: { campeonato_id: id }
      });

      const dançarinos = participantes.filter(p => p.role === 'dancer' || p.role === 'dancarino');
      const dancarinosPagos = dançarinos.filter(d => d.status_pagamento === 'Pago' || d.status_pagamento === 'Adiantado').length;
      const receitaInscricoes = dancarinosPagos * parseFloat(campeonato.preco_inscricao);

      const totalReceitas = receitaPatrocinios + receitaInscricoes;

      // 3. Despesas: Cachês da Produção/Staff/Jurados
      const despesaCaches = participantes
        .filter(p => p.role !== 'dancer' && p.role !== 'dancarino')
        .reduce((sum, p) => sum + parseFloat(p.cache_valor), 0);

      // 4. Despesas: Premiação
      let despesaPremiacao = 0;
      if (campeonato.formato_premiacao === 'rateio') {
        const totalArrecadadoInscricoes = dançarinos.length * parseFloat(campeonato.preco_inscricao);
        const taxaOrganizacao = parseFloat(campeonato.taxa_rateio_organizacao) / 100;
        // Rateio para vencedores é o arrecadado menos a taxa da organização
        despesaPremiacao = totalArrecadadoInscricoes * (1 - taxaOrganizacao);
      } else {
        // Se for prêmio fixo, podemos estipular um valor padrão ou assumir R$ 1000 se não cadastrado
        despesaPremiacao = 1000.00; // Valor fixo padrão
      }

      const totalDespesas = despesaCaches + despesaPremiacao;

      // 5. Impostos (15% sobre receitas brutas como padrão)
      const impostos = totalReceitas * 0.15;

      const lucroLiquido = totalReceitas - totalDespesas - impostos;

      return res.json({
        receitas: {
          patrocinios: receitaPatrocinios,
          inscricoes: receitaInscricoes,
          total: totalReceitas
        },
        despesas: {
          caches: despesaCaches,
          premiacao: despesaPremiacao,
          total: totalDespesas
        },
        impostos,
        lucroLiquido,
        detalhes: {
          totalDancarinos: dançarinos.length,
          dancarinosPagos,
          precoInscricao: campeonato.preco_inscricao
        }
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao gerar resumo financeiro.' });
    }
  }

  // Update Championship details
  async update(req, res) {
    try {
      const { id } = req.params;
      const { nome, data, local, tipo_danca, formato_disputa, duracao_horas, preco_inscricao, formato_premiacao, tamanho_chaveamento, taxa_rateio_organizacao, arte_url, cor_lado_a, cor_lado_b, tempo_slider_patrocinadores } = req.body;

      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      if (!(await checkHasPermission(req.user, campeonato))) {
        return res.status(403).json({ error: 'Sem permissão para alterar este campeonato.' });
      }

      if (tamanho_chaveamento !== undefined && req.user.role !== 'superadmin') {
        const userObj = await Usuario.findByPk(req.user.id);
        const reqTamanho = parseInt(tamanho_chaveamento);
        const maxPermitido = userObj ? (userObj.plano_max_chaveamento || 4) : 4;
        if (reqTamanho > maxPermitido) {
          return res.status(403).json({
            error: `Seu plano atual permite chaveamento máximo de ${maxPermitido}. Solicite a liberação ao Super Admin para alterar para o chaveamento ${reqTamanho}.`
          });
        }
      }

      if (nome !== undefined) campeonato.nome = nome;
      if (data !== undefined) campeonato.data = data;
      if (local !== undefined) campeonato.local = local;
      if (tipo_danca !== undefined) campeonato.tipo_danca = tipo_danca;
      if (formato_disputa !== undefined) campeonato.formato_disputa = formato_disputa;
      if (duracao_horas !== undefined) campeonato.duracao_horas = duracao_horas;
      if (preco_inscricao !== undefined) campeonato.preco_inscricao = preco_inscricao;
      if (formato_premiacao !== undefined) campeonato.formato_premiacao = formato_premiacao;
      if (tamanho_chaveamento !== undefined) campeonato.tamanho_chaveamento = tamanho_chaveamento;
      if (taxa_rateio_organizacao !== undefined) campeonato.taxa_rateio_organizacao = taxa_rateio_organizacao;
      if (arte_url !== undefined) campeonato.arte_url = arte_url;
      if (cor_lado_a !== undefined) campeonato.cor_lado_a = cor_lado_a;
      if (cor_lado_b !== undefined) campeonato.cor_lado_b = cor_lado_b;
      if (tempo_slider_patrocinadores !== undefined) campeonato.tempo_slider_patrocinadores = parseInt(tempo_slider_patrocinadores) || 5;

      await campeonato.save();
      return res.json({ message: 'Campeonato atualizado com sucesso!', campeonato });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao atualizar campeonato.' });
    }
  }

  // Delete Championship
  async delete(req, res) {
    try {
      const { id } = req.params;
      const campeonato = await Campeonato.findByPk(id);
      if (!campeonato) {
        return res.status(404).json({ error: 'Campeonato não encontrado.' });
      }

      // Superadmin pode deletar qualquer campeonato; demais só o próprio
      if (req.user.role !== 'superadmin' && campeonato.criador_id !== req.user.id) {
        return res.status(403).json({ error: 'Sem permissão para excluir este campeonato.' });
      }

      // Delete associated battles and details
      const battles = await Batalha.findAll({ where: { campeonato_id: id } });
      for (const b of battles) {
        await BatalhaParticipante.destroy({ where: { batalha_id: b.id } });
        await Voto.destroy({ where: { batalha_id: b.id } });
        await b.destroy();
      }

      await CampeonatoParticipante.destroy({ where: { campeonato_id: id } });
      await CampeonatoPatrocinador.destroy({ where: { campeonato_id: id } });

      await campeonato.destroy();
      return res.json({ message: 'Campeonato excluído com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao excluir campeonato.' });
    }
  }

  // Update Participant details (by Creator)
  async updateParticipant(req, res) {
    try {
      const { participantId } = req.params;
      const {
        role,
        sub_role,
        cache_valor,
        status_pagamento,
        is_bypass,
        nome,
        apelido,
        nome_artistico,
        crew_grupo,
        idade,
        resumo_artistico,
        altura,
        peso,
        nacionalidade,
        foto_url,
        telefone,
        endereco
      } = req.body;

      const participant = await CampeonatoParticipante.findByPk(participantId, {
        include: [{ model: Campeonato }]
      });
      if (!participant) {
        return res.status(404).json({ error: 'Participante não encontrado.' });
      }

      // Check permission
      if (!(await checkHasPermission(req.user, participant.Campeonato))) {
        return res.status(403).json({ error: 'Sem permissão para alterar participante.' });
      }

      if (role !== undefined) participant.role = role;
      if (sub_role !== undefined) participant.sub_role = sub_role;
      if (cache_valor !== undefined) participant.cache_valor = parseFloat(cache_valor);
      if (status_pagamento !== undefined) participant.status_pagamento = status_pagamento;
      if (is_bypass !== undefined) participant.is_bypass = is_bypass;
      
      // Profile details
      if (apelido !== undefined) participant.apelido = apelido;
      if (nome_artistico !== undefined) participant.nome_artistico = nome_artistico;
      if (crew_grupo !== undefined) participant.crew_grupo = crew_grupo;
      if (idade !== undefined) participant.idade = idade ? parseInt(idade) : null;
      if (resumo_artistico !== undefined) participant.resumo_artistico = resumo_artistico;
      if (altura !== undefined) participant.altura = altura ? parseFloat(altura) : null;
      if (peso !== undefined) participant.peso = peso ? parseFloat(peso) : null;
      if (nacionalidade !== undefined) participant.nacionalidade = nacionalidade;

      await participant.save();

      // Update associated user (sync with global profile)
      const user = await Usuario.findByPk(participant.usuario_id);
      if (user) {
        if (nome !== undefined) user.nome = nome;
        if (foto_url !== undefined) user.foto_url = foto_url;
        if (telefone !== undefined) user.telefone = telefone;
        if (endereco !== undefined) user.endereco = endereco;
        // Sync artistic profile to global user
        if (apelido !== undefined) user.apelido = apelido;
        if (nome_artistico !== undefined) user.nome_artistico = nome_artistico;
        if (crew_grupo !== undefined) user.crew_grupo = crew_grupo;
        if (idade !== undefined) user.idade = idade ? parseInt(idade) : null;
        if (resumo_artistico !== undefined) user.resumo_artistico = resumo_artistico;
        if (altura !== undefined) user.altura = altura ? parseFloat(altura) : null;
        if (peso !== undefined) user.peso = peso ? parseFloat(peso) : null;
        if (nacionalidade !== undefined) user.nacionalidade = nacionalidade;
        await user.save();
      }

      // Emit WS event
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${participant.campeonato_id}`).emit('participant_updated', { participantId: participant.id });
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.json({ message: 'Participante atualizado com sucesso!', participant });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao atualizar participante.' });
    }
  }

  // Delete Participant from Championship (by Creator)
  async deleteParticipant(req, res) {
    try {
      const { participantId } = req.params;

      const participant = await CampeonatoParticipante.findByPk(participantId, {
        include: [{ model: Campeonato }]
      });
      if (!participant) {
        return res.status(404).json({ error: 'Participante não encontrado.' });
      }

      // Check permission
      if (!(await checkHasPermission(req.user, participant.Campeonato))) {
        return res.status(403).json({ error: 'Sem permissão para remover participante.' });
      }

      const campId = participant.campeonato_id;
      await participant.destroy();

      // Emit WS event
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`championship_${campId}`).emit('participant_updated', { participantId });
        }
      } catch (wsErr) {
        console.error(wsErr);
      }

      return res.json({ message: 'Participante removido com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao remover participante.' });
    }
  }

  // Get global user profile by participant link ID (for pre-filling registration forms)
  async getParticipantProfile(req, res) {
    try {
      const { participantId } = req.params;

      const participant = await CampeonatoParticipante.findByPk(participantId, {
        include: [
          { model: Usuario, as: 'detalhesUsuario', attributes: { exclude: ['senha_hash'] } },
          { model: Campeonato, attributes: ['id', 'nome', 'tipo_danca', 'data', 'local'] }
        ]
      });

      if (!participant) {
        return res.status(404).json({ error: 'Participante não encontrado.' });
      }

      const user = participant.detalhesUsuario;
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      const jwt = require('jsonwebtoken');
      const JWT_SECRET = process.env.JWT_SECRET || 'flyingmanager_secret_key_12345';
      let token = null;
      
      if (participant.status_cadastro === 'concluido') {
        token = jwt.sign(
          { id: user.id, nome: user.nome, email: user.email, role: user.role },
          JWT_SECRET,
          { expiresIn: '7d' }
        );
      }

      return res.json({
        usuario: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          telefone: user.telefone,
          endereco: user.endereco,
          foto_url: user.foto_url,
          apelido: user.apelido,
          nome_artistico: user.nome_artistico,
          crew_grupo: user.crew_grupo,
          idade: user.idade,
          resumo_artistico: user.resumo_artistico,
          altura: user.altura,
          peso: user.peso,
          nacionalidade: user.nacionalidade
        },
        participant: {
          id: participant.id,
          role: participant.role,
          status_cadastro: participant.status_cadastro,
          campeonato_id: participant.campeonato_id
        },
        campeonato: participant.Campeonato ? {
          id: participant.Campeonato.id,
          nome: participant.Campeonato.nome,
          tipo_danca: participant.Campeonato.tipo_danca,
          data: participant.Campeonato.data,
          local: participant.Campeonato.local
        } : null,
        token
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar perfil do participante.' });
    }
  }
}

module.exports = new ChampionshipController();
