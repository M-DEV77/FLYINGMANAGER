const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'flyingmanager_secret_key_12345';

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

      // Create user
      const user = await Usuario.create({
        nome,
        email,
        senha_hash,
        telefone,
        endereco,
        role: role || 'dancer'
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
        attributes: { exclude: ['senha_hash'] }
      });
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }
      return res.json(user);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro interno ao obter usuário.' });
    }
  }

  async updateProfile(req, res) {
    try {
      const { nome, senha, foto_url, telefone, endereco, apelido, nome_artistico, crew_grupo, idade, resumo_artistico, altura, peso, nacionalidade } = req.body;
      const user = await Usuario.findByPk(req.user.id);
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

      if (senha) {
        const salt = await bcrypt.genSalt(10);
        user.senha_hash = await bcrypt.hash(senha, salt);
      }

      await user.save();

      // Return user without password
      const updatedUser = user.toJSON();
      delete updatedUser.senha_hash;

      return res.json({ message: 'Perfil atualizado com sucesso!', usuario: updatedUser });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro interno ao atualizar perfil.' });
    }
  }
}

module.exports = new AuthController();
