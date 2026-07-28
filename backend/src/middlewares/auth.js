const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'flyingmanager_secret_key_12345';

const auth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Nenhum token fornecido.' });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2) {
    return res.status(401).json({ error: 'Erro no formato do token.' });
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ error: 'Token mal formatado.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Token inválido.' });
    }

    req.user = decoded;
    return next();
  });
};

/**
 * Middleware que garante que apenas superadmin e creator podem criar campeonatos/ligas.
 * Usuários comuns recebem mensagem orientando a solicitar permissão.
 */
const requireCreator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Não autenticado.' });
  }

  if (req.user.role === 'superadmin' || req.user.role === 'creator') {
    return next();
  }

  return res.status(403).json({
    error: 'Permissão negada.',
    message: 'Apenas criadores autorizados podem criar campeonatos e ligas. Para solicitar permissão, entre em contato com o administrador:',
    contato: {
      email: 'marceloolimpiofbc@gmail.com',
      whatsapp: '41992764459'
    }
  });
};

module.exports = auth;
module.exports.requireCreator = requireCreator;

/**
 * Middleware exclusivo para superadmin.
 * Bloqueia qualquer outro tipo de usuário.
 */
const requireSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Não autenticado.' });
  }

  if (req.user.role === 'superadmin') {
    return next();
  }

  return res.status(403).json({
    error: 'Acesso negado.',
    message: 'Esta ação é exclusiva do administrador do sistema.'
  });
};

module.exports.requireSuperAdmin = requireSuperAdmin;
