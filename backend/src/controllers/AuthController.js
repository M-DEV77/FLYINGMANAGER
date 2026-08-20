const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario, SolicitacaoCreator, Conquista } = require('../models');
const { Op } = require('sequelize');

const JWT_SECRET = process.env.JWT_SECRET || 'flyingmanager_secret_key_12345';

function parseGaleria(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

class AuthController {
  async register(req, res) {
    try {
      const { nome, email, senha, telefone, endereco, role } = req.body;

      if (!nome || !email || !senha) {
        return res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios.' });
      }

      // Check if user already exists
      const existingUser = await Usuario.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: 'Este e-mail já está em uso.' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const senha_hash = await bcrypt.hash(senha, salt);

      // Define a role padrão (bloqueia registro direto como creator ou superadmin)
      let finalRole = role || 'dancer';
      if (finalRole === 'creator' || finalRole === 'superadmin') {
        finalRole = 'dancer';
      }

      // Create user
      const user = await Usuario.create({
        nome,
        email,
        senha_hash,
        telefone,
        endereco,
        role: finalRole
      });

      // Generate token
      const token = jwt.sign(
        { id: user.id, nome: user.nome, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(201).json({
        token,
        usuario: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro interno ao realizar cadastro.' });
    }
  }

  async login(req, res) {
    try {
      const { email, senha } = req.body;

      if (!email || !senha) {
        return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
      }

      const user = await Usuario.findOne({ where: { email } });
      if (!user) {
        return res.status(400).json({ error: 'Credenciais inválidas.' });
      }

      const isMatch = await bcrypt.compare(senha, user.senha_hash);
      if (!isMatch) {
        return res.status(400).json({ error: 'Credenciais inválidas.' });
      }

      const token = jwt.sign(
        { id: user.id, nome: user.nome, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        token,
        usuario: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro interno ao realizar login.' });
    }
  }

  async getMe(req, res) {
    try {
      const user = await Usuario.findByPk(req.user.id, {
        attributes: { exclude: ['senha_hash'] },
        include: [{ model: Conquista, as: 'conquistas' }]
      });
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }
      const userData = user.toJSON();
      userData.galeria_fotos = parseGaleria(userData.galeria_fotos);
      return res.json(userData);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro interno ao obter usuário.' });
    }
  }

  // [PÚBLICO] Portfólio compartilhável — não exige autenticação.
  // Retorna apenas os campos vitrine: foto/galeria, conquistas, bio e contatos.
  async getPublicPortfolio(req, res) {
    try {
      const { id } = req.params;
      const user = await Usuario.findByPk(id, {
        attributes: [
          'id', 'nome', 'apelido', 'nome_artistico', 'crew_grupo',
          'nacionalidade', 'role', 'foto_url', 'galeria_fotos',
          'resumo_artistico', 'plano_status', 'email', 'telefone'
        ],
        include: [{ model: Conquista, as: 'conquistas' }]
      });
      if (!user) {
        return res.status(404).json({ error: 'Portfólio não encontrado.' });
      }
      const userData = user.toJSON();
      userData.galeria_fotos = parseGaleria(userData.galeria_fotos);
      return res.json(userData);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro interno ao obter portfólio.' });
    }
  }

  async updateProfile(req, res) {
    try {
      const { nome, senha, foto_url, telefone, endereco, apelido, nome_artistico, crew_grupo, idade, resumo_artistico, altura, peso, nacionalidade, galeria_fotos } = req.body;
      const user = await Usuario.findByPk(req.user.id, {
        include: [{ model: Conquista, as: 'conquistas' }]
      });
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      if (nome) user.nome = nome;
      if (foto_url !== undefined) user.foto_url = foto_url;
      if (telefone !== undefined) user.telefone = telefone;
      if (endereco !== undefined) user.endereco = endereco;

      // Perfil artístico global
      if (apelido !== undefined) user.apelido = apelido;
      if (nome_artistico !== undefined) user.nome_artistico = nome_artistico;
      if (crew_grupo !== undefined) user.crew_grupo = crew_grupo;
      if (idade !== undefined) user.idade = idade ? parseInt(idade) : null;
      if (resumo_artistico !== undefined) user.resumo_artistico = resumo_artistico;
      if (altura !== undefined) user.altura = altura ? parseFloat(altura) : null;
      if (peso !== undefined) user.peso = peso ? parseFloat(peso) : null;
      if (nacionalidade !== undefined) user.nacionalidade = nacionalidade;
      if (galeria_fotos !== undefined) user.galeria_fotos = JSON.stringify(Array.isArray(galeria_fotos) ? galeria_fotos : []);

      if (senha) {
        const salt = await bcrypt.genSalt(10);
        user.senha_hash = await bcrypt.hash(senha, salt);
      }

      await user.save();

      // Return user without password
      const updatedUser = user.toJSON();
      delete updatedUser.senha_hash;
      updatedUser.galeria_fotos = parseGaleria(updatedUser.galeria_fotos);

      return res.json({ message: 'Perfil atualizado com sucesso!', usuario: updatedUser });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro interno ao atualizar perfil.' });
    }
  }

  // [SUPERADMIN] Listar todos os usuários
  async listAll(req, res) {
    try {
      const usuarios = await Usuario.findAll({
        attributes: { exclude: ['senha_hash'] },
        order: [['createdAt', 'DESC']]
      });
      return res.json(usuarios);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar usuários.' });
    }
  }

  // [SUPERADMIN] Deletar usuário
  async deleteUser(req, res) {
    try {
      const { id } = req.params;

      // Não pode deletar a si mesmo
      if (parseInt(id) === req.user.id) {
        return res.status(400).json({ error: 'Você não pode deletar sua própria conta.' });
      }

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      // Não pode deletar outro superadmin
      if (usuario.role === 'superadmin') {
        return res.status(403).json({ error: 'Não é possível deletar outro superadmin.' });
      }

      await usuario.destroy();
      return res.json({ message: 'Usuário deletado com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao deletar usuário.' });
    }
  }

  // [SUPERADMIN] Alterar role de um usuário
  async changeRole(req, res) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      const rolesPermitidas = ['creator', 'dancer', 'judge', 'dj', 'mc', 'production'];
      if (!rolesPermitidas.includes(role)) {
        return res.status(400).json({ error: `Role inválida. Permitidas: ${rolesPermitidas.join(', ')}` });
      }

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      if (usuario.role === 'superadmin') {
        return res.status(403).json({ error: 'Não é possível alterar a role do superadmin.' });
      }

      usuario.role = role;
      await usuario.save();

      return res.json({ message: `Role alterada para "${role}" com sucesso!`, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role } });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao alterar role.' });
    }
  }

  // Usuário solicita permissão de criador
  async requestCreator(req, res) {
    try {
      const { mensagem } = req.body;
      const usuario_id = req.user.id;

      // Já é creator ou superadmin
      if (req.user.role === 'creator' || req.user.role === 'superadmin') {
        return res.status(400).json({ error: 'Você já possui permissão de criador.' });
      }

      // Verifica se já tem solicitação pendente
      const pendente = await SolicitacaoCreator.findOne({
        where: { usuario_id, status: 'pendente' }
      });
      if (pendente) {
        return res.status(400).json({ error: 'Você já possui uma solicitação pendente. Aguarde a aprovação do administrador.' });
      }

      const solicitacao = await SolicitacaoCreator.create({ usuario_id, mensagem });
      return res.status(201).json({ message: 'Solicitação enviada com sucesso! Aguarde a aprovação do administrador.', solicitacao });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao enviar solicitação.' });
    }
  }

  // Usuário consulta suas próprias solicitações
  async myCreatorRequest(req, res) {
    try {
      const solicitacao = await SolicitacaoCreator.findOne({
        where: { usuario_id: req.user.id },
        order: [['createdAt', 'DESC']]
      });
      return res.json(solicitacao || null);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar solicitação.' });
    }
  }

  // [SUPERADMIN] Listar todas as solicitações de creator
  async listCreatorRequests(req, res) {
    try {
      const solicitacoes = await SolicitacaoCreator.findAll({
        include: [{
          model: Usuario,
          as: 'solicitanteCreator',
          attributes: ['id', 'nome', 'email', 'role', 'telefone', 'created_at']
        }],
        order: [['created_at', 'DESC']]
      });
      return res.json(solicitacoes);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar solicitações.' });
    }
  }

  // [SUPERADMIN] Aprovar ou rejeitar solicitação de creator
  async respondCreatorRequest(req, res) {
    try {
      const { id } = req.params;
      const { acao, resposta_admin } = req.body; // acao: 'aprovar' | 'rejeitar'

      if (!['aprovar', 'rejeitar'].includes(acao)) {
        return res.status(400).json({ error: 'Ação inválida. Use "aprovar" ou "rejeitar".' });
      }

      const solicitacao = await SolicitacaoCreator.findByPk(id, {
        include: [{ model: Usuario, as: 'solicitanteCreator' }]
      });
      if (!solicitacao) {
        return res.status(404).json({ error: 'Solicitação não encontrada.' });
      }

      if (solicitacao.status !== 'pendente') {
        return res.status(400).json({ error: 'Esta solicitação já foi processada.' });
      }

      solicitacao.status = acao === 'aprovar' ? 'aprovado' : 'rejeitado';
      solicitacao.resposta_admin = resposta_admin || null;
      await solicitacao.save();

      // Se aprovado, promove o usuário para creator
      if (acao === 'aprovar') {
        const usuario = await Usuario.findByPk(solicitacao.usuario_id);
        if (usuario) {
          usuario.role = 'creator';
          await usuario.save();
        }
      }

      const msg = acao === 'aprovar'
        ? `Solicitação aprovada! ${solicitacao.solicitanteCreator?.nome} agora é um criador.`
        : `Solicitação rejeitada.`;

      return res.json({ message: msg });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao processar solicitação.' });
    }
  }

  // Listar todos os dançarinos cadastrados no sistema (acessível por usuários autenticados)
  async listDancers(req, res) {
    try {
      const dancarinos = await Usuario.findAll({
        where: {
          role: { [Op.in]: ['dancer', 'dancarino'] }
        },
        attributes: { exclude: ['senha_hash'] },
        order: [['nome_artistico', 'ASC'], ['nome', 'ASC']]
      });
      return res.json(dancarinos);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar dançarinos.' });
    }
  }

  // Listar todos os usuários cadastrados (para painel de adição de participantes)
  async listPublicUsers(req, res) {
    try {
      const usuarios = await Usuario.findAll({
        attributes: { exclude: ['senha_hash'] },
        include: [{ model: Conquista, as: 'conquistas' }],
        order: [['nome', 'ASC']]
      });
      return res.json(usuarios);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar usuários.' });
    }
  }

  // Alterar plano de usuário (SuperAdmin only)
  async updateUserPlan(req, res) {
    try {
      const { id } = req.params;
      const { plano_max_chaveamento, plano_status } = req.body;

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      if (plano_max_chaveamento !== undefined) {
        usuario.plano_max_chaveamento = parseInt(plano_max_chaveamento);
      }
      if (plano_status !== undefined) {
        usuario.plano_status = plano_status;
      }

      await usuario.save();

      return res.json({
        message: 'Plano do usuário atualizado com sucesso!',
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          role: usuario.role,
          plano_max_chaveamento: usuario.plano_max_chaveamento,
          plano_status: usuario.plano_status
        }
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao atualizar plano do usuário.' });
    }
  }

  // --- CONQUISTAS ---
  async addConquista(req, res) {
    try {
      const { nome, detalhe, foto_url } = req.body;
      const usuario_id = req.user.id;

      if (!nome) {
        return res.status(400).json({ error: 'O nome da conquista é obrigatório.' });
      }

      const conquista = await Conquista.create({
        usuario_id,
        nome,
        detalhe,
        foto_url
      });

      return res.status(201).json({ message: 'Conquista adicionada com sucesso!', conquista });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao adicionar conquista.' });
    }
  }

  async deleteConquista(req, res) {
    try {
      const { id } = req.params;
      const usuario_id = req.user.id;

      const conquista = await Conquista.findOne({ where: { id, usuario_id } });
      if (!conquista) {
        return res.status(404).json({ error: 'Conquista não encontrada ou você não tem permissão.' });
      }

      await conquista.destroy();
      return res.json({ message: 'Conquista removida com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao remover conquista.' });
    }
  }
}

module.exports = new AuthController();
