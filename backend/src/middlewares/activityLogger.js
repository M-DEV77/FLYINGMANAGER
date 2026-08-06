/**
 * Middleware de registro de atividades.
 * Intercepta respostas 2xx e grava assincronamente no banco.
 * Não bloqueia a requisição.
 */

const ACTION_MAP = {
  'POST /api/auth/login':                          { action: 'LOGIN',                    entity: 'usuario' },
  'POST /api/auth/register':                       { action: 'REGISTRO',                 entity: 'usuario' },
  'PUT /api/auth/profile':                         { action: 'EDITAR_PERFIL',            entity: 'usuario' },
  'POST /api/championships':                       { action: 'CRIAR_CAMPEONATO',         entity: 'campeonato' },
  'PUT /api/championships/:id':                    { action: 'EDITAR_CAMPEONATO',        entity: 'campeonato' },
  'DELETE /api/championships/:id':                 { action: 'EXCLUIR_CAMPEONATO',       entity: 'campeonato' },
  'POST /api/championships/:id/participants':      { action: 'ADICIONAR_PARTICIPANTE',   entity: 'participante' },
  'DELETE /api/participants/:participantId':        { action: 'REMOVER_PARTICIPANTE',     entity: 'participante' },
  'PUT /api/participants/:participantId':           { action: 'EDITAR_PARTICIPANTE',      entity: 'participante' },
  'POST /api/battles/generate-bracket':            { action: 'GERAR_CHAVEAMENTO',        entity: 'batalha' },
  'POST /api/championships/:id/generate-eliminatory': { action: 'GERAR_ELIMINATORIA',   entity: 'batalha' },
  'PUT /api/battles/:id/status':                   { action: 'ALTERAR_STATUS_BATALHA',   entity: 'batalha' },
  'POST /api/championships/:campeonato_id/advance-winners': { action: 'AVANÇAR_VENCEDORES', entity: 'batalha' },
  'POST /api/championships/:campeonato_id/reset-bracket':   { action: 'RESETAR_CHAVEAMENTO', entity: 'campeonato' },
  'POST /api/championships/:id/sponsors':          { action: 'ADICIONAR_PATROCINADOR',   entity: 'patrocinador' },
  'PUT /api/championships/:id/sponsors/:linkId':   { action: 'EDITAR_PATROCINADOR',      entity: 'patrocinador' },
  'DELETE /api/championships/:id/sponsors/:linkId':{ action: 'REMOVER_PATROCINADOR',     entity: 'patrocinador' },
  'POST /api/championships/:id/invite':            { action: 'CONVIDAR_USUARIO',         entity: 'convite' },
  'POST /api/championships/:id/invite-all':        { action: 'CONVIDAR_TODOS',           entity: 'convite' },
  'PUT /api/participation-requests/:requestId/respond': { action: 'RESPONDER_SOLICITACAO', entity: 'solicitacao' },
  'POST /api/leagues':                             { action: 'CRIAR_LIGA',               entity: 'liga' },
  'PUT /api/leagues/:id':                          { action: 'EDITAR_LIGA',              entity: 'liga' },
  'DELETE /api/leagues/:id':                       { action: 'EXCLUIR_LIGA',             entity: 'liga' },
  'POST /api/leagues/:id/championships':           { action: 'VINCULAR_CAMPEONATO_LIGA', entity: 'liga' },
  'DELETE /api/leagues/:id/championships/:campId': { action: 'DESVINCULAR_CAMPEONATO',   entity: 'liga' },
  'DELETE /api/admin/users/:id':                   { action: 'EXCLUIR_USUARIO',          entity: 'usuario' },
  'PUT /api/admin/users/:id/role':                 { action: 'ALTERAR_ROLE_USUARIO',     entity: 'usuario' },
  'PUT /api/admin/users/:id/plan':                 { action: 'ALTERAR_PLANO_USUARIO',    entity: 'usuario' },
  'PUT /api/admin/creator-requests/:id/respond':   { action: 'RESPONDER_SOLICITACAO_CREATOR', entity: 'usuario' },
  'POST /api/sponsors/master':                     { action: 'CRIAR_PATROCINADOR_MASTER',entity: 'patrocinador' },
  'PUT /api/sponsors/master/:id':                  { action: 'EDITAR_PATROCINADOR_MASTER',entity: 'patrocinador' },
  'DELETE /api/sponsors/master/:id':               { action: 'REMOVER_PATROCINADOR_MASTER', entity: 'patrocinador' },
  'POST /api/championships/:id/permissions':       { action: 'ADICIONAR_PERMISSAO',      entity: 'permissao' },
  'DELETE /api/championships/:id/permissions/:userId': { action: 'REMOVER_PERMISSAO',   entity: 'permissao' },
  'POST /api/admin/backup/restore':                { action: 'RESTAURAR_BANCO',          entity: 'sistema' },
};

/**
 * Normaliza a URL substituindo IDs numéricos por parâmetros genéricos
 */
function normalizeRoute(method, url) {
  // Remove query string
  const cleanUrl = url.split('?')[0];
  // Substitui segmentos numéricos por :id/:participantId genérico
  const normalized = cleanUrl.replace(/\/\d+/g, '/:id');
  return `${method} ${normalized}`;
}

function getActionInfo(method, url) {
  const key = normalizeRoute(method, url);
  // Busca exata
  if (ACTION_MAP[key]) return ACTION_MAP[key];
  // Busca por prefixo mais próximo
  for (const [pattern, info] of Object.entries(ACTION_MAP)) {
    const parts = pattern.split(' ');
    if (parts[0] !== method) continue;
    const regexStr = '^' + parts[1]
      .replace(/:[^/]+/g, '[^/]+')
      .replace(/\//g, '\\/') + '$';
    if (new RegExp(regexStr).test(cleanUrl(url))) return info;
  }
  return null;
}

function cleanUrl(url) {
  return url.split('?')[0];
}

function activityLogger(req, res, next) {
  const originalJson = res.json.bind(res);

  res.json = function (data) {
    // Registrar após a resposta ser enviada
    const statusCode = res.statusCode;
    if (statusCode >= 200 && statusCode < 300) {
      setImmediate(async () => {
        try {
          const actionInfo = getActionInfo(req.method, req.originalUrl || req.url);
          if (!actionInfo) return;

          const { ActivityLog } = require('../models');
          const user = req.user || null;

          // Extrai entity_id da URL ou do body
          const urlMatch = cleanUrl(req.originalUrl || req.url).match(/\/(\d+)(?:\/|$)/);
          const entityId = urlMatch ? urlMatch[1] : null;

          // Detalhes extras do body (sem senha)
          let details = null;
          if (req.body && Object.keys(req.body).length > 0) {
            const safeBody = { ...req.body };
            delete safeBody.senha;
            delete safeBody.senha_hash;
            delete safeBody.password;
            if (Object.keys(safeBody).length > 0) {
              details = safeBody;
            }
          }

          await ActivityLog.create({
            usuario_id: user?.id || null,
            usuario_nome: user?.nome || user?.email || 'Anônimo',
            usuario_role: user?.role || null,
            action: actionInfo.action,
            entity_type: actionInfo.entity,
            entity_id: entityId,
            details,
            ip: req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || null
          });
        } catch (err) {
          // Silently fail — never break the app because of logging
          console.error('[ActivityLogger] Erro ao gravar log:', err.message);
        }
      });
    }

    return originalJson(data);
  };

  next();
}

module.exports = activityLogger;
