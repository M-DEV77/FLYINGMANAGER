/**
 * Configuração sensível lida das variáveis de ambiente.
 * Nada de senha, chave ou dado pessoal fica no código: tudo vem do .env ou do painel de deploy.
 */
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

// Chave que assina os tokens de login. Em produção é obrigatória: sem ela, qualquer pessoa
// que conheça uma chave padrão conseguiria gerar um token de administrador.
let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  if (isProduction) {
    console.error('❌ JWT_SECRET não definido. Defina a variável de ambiente JWT_SECRET antes de iniciar em produção.');
    process.exit(1);
  }
  JWT_SECRET = 'dev-only-secret-nao-use-em-producao';
  console.warn('⚠️  JWT_SECRET não definido: usando chave de desenvolvimento. Não use assim em produção.');
}

// Superadmin criado/garantido na inicialização (opcional).
const SUPERADMIN = {
  nome: process.env.SUPERADMIN_NOME || 'Administrador',
  email: process.env.SUPERADMIN_EMAIL || '',
  senha: process.env.SUPERADMIN_SENHA || '',
  telefone: process.env.SUPERADMIN_TELEFONE || null
};

// Contato exibido a quem pede permissão de criador.
const ADMIN_CONTATO = {
  email: process.env.ADMIN_CONTATO_EMAIL || SUPERADMIN.email || '',
  whatsapp: process.env.ADMIN_CONTATO_WHATSAPP || ''
};

module.exports = { JWT_SECRET, SUPERADMIN, ADMIN_CONTATO, isProduction };
