/**
 * Cria (ou promove) o super usuário (superadmin) no banco de dados.
 *
 * Os dados vêm das variáveis de ambiente (arquivo .env ou painel de deploy):
 *   SUPERADMIN_EMAIL     obrigatório
 *   SUPERADMIN_SENHA     obrigatório para criar um usuário novo
 *   SUPERADMIN_NOME      opcional
 *   SUPERADMIN_TELEFONE  opcional
 *
 * Execute uma única vez: node createSuperAdmin.js
 */

const bcrypt = require('bcryptjs');
const { SUPERADMIN } = require('./src/config/env');
const { sequelize, Usuario } = require('./src/models');

async function createSuperAdmin() {
  if (!SUPERADMIN.email) {
    console.error('❌ Defina SUPERADMIN_EMAIL (e SUPERADMIN_SENHA) no .env antes de rodar este script.');
    process.exit(1);
  }

  try {
    await sequelize.authenticate();
    console.log('✅ Conectado ao banco de dados.');

    // Sync das tabelas sem forçar recriação
    await sequelize.sync({ alter: true });
    console.log('✅ Tabelas sincronizadas.');

    const existingUser = await Usuario.findOne({ where: { email: SUPERADMIN.email } });
    if (existingUser) {
      if (existingUser.role !== 'superadmin') {
        existingUser.role = 'superadmin';
        await existingUser.save();
        console.log('🔄 Usuário existente promovido a superadmin!');
      } else {
        console.log('ℹ️  Super usuário já existe e está configurado corretamente.');
      }
      return;
    }

    if (!SUPERADMIN.senha) {
      console.error('❌ O usuário não existe e SUPERADMIN_SENHA está vazio: defina a senha para criá-lo.');
      return;
    }

    const senha_hash = await bcrypt.hash(SUPERADMIN.senha, await bcrypt.genSalt(10));
    await Usuario.create({
      nome: SUPERADMIN.nome,
      email: SUPERADMIN.email,
      senha_hash,
      role: 'superadmin',
      telefone: SUPERADMIN.telefone
    });

    console.log(`🚀 Super usuário criado com sucesso: ${SUPERADMIN.email}`);
  } catch (err) {
    console.error('❌ Erro ao criar super usuário:', err.message);
    console.error(err);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
}

createSuperAdmin();
