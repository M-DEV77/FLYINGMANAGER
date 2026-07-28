/**
 * Script para criar o super usuário (superadmin) no banco de dados.
 * Execute uma única vez: node createSuperAdmin.js
 */

const bcrypt = require('bcryptjs');
const path = require('path');

// Carrega os models e a conexão com o banco
const { sequelize, Usuario } = require('./src/models');

const SUPER_ADMIN = {
  nome: 'Marcelo Olimpio',
  email: 'marceloolimpiofbc@gmail.com',
  senha: '593204',
  role: 'superadmin',
  telefone: '41992764459'
};

async function createSuperAdmin() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado ao banco de dados.');

    // Sync das tabelas sem forçar recriação
    await sequelize.sync({ alter: true });
    console.log('✅ Tabelas sincronizadas (ENUM atualizado).');

    // Verifica se já existe
    const existingUser = await Usuario.findOne({ where: { email: SUPER_ADMIN.email } });
    if (existingUser) {
      // Atualiza para superadmin se necessário
      if (existingUser.role !== 'superadmin') {
        existingUser.role = 'superadmin';
        await existingUser.save();
        console.log('🔄 Usuário existente promovido a superadmin!');
      } else {
        console.log('ℹ️  Super usuário já existe e está configurado corretamente.');
      }
      return;
    }

    // Hash da senha
    const salt = await bcrypt.genSalt(10);
    const senha_hash = await bcrypt.hash(SUPER_ADMIN.senha, salt);

    // Cria o super usuário
    await Usuario.create({
      nome: SUPER_ADMIN.nome,
      email: SUPER_ADMIN.email,
      senha_hash,
      role: SUPER_ADMIN.role,
      telefone: SUPER_ADMIN.telefone
    });

    console.log('🚀 Super usuário criado com sucesso!');
    console.log(`   Email: ${SUPER_ADMIN.email}`);
    console.log(`   Senha: ${SUPER_ADMIN.senha}`);
    console.log(`   Role:  ${SUPER_ADMIN.role}`);
  } catch (err) {
    console.error('❌ Erro ao criar super usuário:', err.message);
    console.error(err);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
}

createSuperAdmin();
