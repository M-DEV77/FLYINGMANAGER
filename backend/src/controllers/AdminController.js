const { ActivityLog, sequelize } = require('../models');
const { Op } = require('sequelize');
const XLSX = require('xlsx');
const path = require('path');

/**
 * Lista logs de atividade com filtros e paginação (apenas superadmin)
 */
exports.getLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      action,
      usuario_nome,
      entity_type,
      date_from,
      date_to
    } = req.query;

    const where = {};

    if (action) where.action = { [Op.like]: `%${action}%` };
    if (usuario_nome) where.usuario_nome = { [Op.like]: `%${usuario_nome}%` };
    if (entity_type) where.entity_type = entity_type;

    if (date_from || date_to) {
      where.created_at = {};
      if (date_from) where.created_at[Op.gte] = new Date(date_from);
      if (date_to) {
        const end = new Date(date_to);
        end.setHours(23, 59, 59, 999);
        where.created_at[Op.lte] = end;
      }
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await ActivityLog.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    return res.json({
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / parseInt(limit)),
      logs: rows
    });
  } catch (err) {
    console.error('[AdminController.getLogs]', err);
    return res.status(500).json({ error: 'Erro ao buscar logs.' });
  }
};

/**
 * Apaga logs mais antigos que X dias (padrão: 30)
 */
exports.deleteLogs = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const deleted = await ActivityLog.destroy({
      where: {
        created_at: { [Op.lt]: cutoff }
      }
    });

    return res.json({ message: `${deleted} log(s) apagado(s) com mais de ${days} dia(s).`, deleted });
  } catch (err) {
    console.error('[AdminController.deleteLogs]', err);
    return res.status(500).json({ error: 'Erro ao apagar logs.' });
  }
};

/**
 * Exporta todas as tabelas do banco como arquivo Excel (.xlsx)
 */
exports.downloadBackup = async (req, res) => {
  try {
    const wb = XLSX.utils.book_new();

    // Lista de tabelas para exportar
    const tables = [
      { name: 'Usuarios', query: 'SELECT * FROM usuarios' },
      { name: 'Campeonatos', query: 'SELECT * FROM campeonatos' },
      { name: 'Participantes', query: 'SELECT * FROM campeonato_participantes' },
      { name: 'Batalhas', query: 'SELECT * FROM batalhas' },
      { name: 'Batalha_Participantes', query: 'SELECT * FROM batalha_participantes' },
      { name: 'Votos', query: 'SELECT * FROM votos' },
      { name: 'Ligas', query: 'SELECT * FROM ligas' },
      { name: 'Liga_Campeonatos', query: 'SELECT * FROM liga_campeonatos' },
      { name: 'Liga_Pontuacoes', query: 'SELECT * FROM liga_pontuacoes' },
      { name: 'Sponsors', query: 'SELECT * FROM sponsors' },
      { name: 'Patrocinadores_Vinc', query: 'SELECT * FROM campeonato_patrocinadores' },
      { name: 'Solicitacoes_Part', query: 'SELECT * FROM solicitacao_participacaos' },
      { name: 'Solicitacoes_Creator', query: 'SELECT * FROM solicitacao_creators' },
      { name: 'Permissoes', query: 'SELECT * FROM campeonato_permissaos' },
      { name: 'Logs_Atividade', query: 'SELECT * FROM activity_logs' },
    ];

    for (const table of tables) {
      try {
        const [rows] = await sequelize.query(table.query);
        // Remove colunas de senha do backup de usuários
        if (table.name === 'Usuarios') {
          rows.forEach(r => { delete r.senha_hash; });
        }
        const ws = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{ info: 'Tabela vazia' }]);
        XLSX.utils.book_append_sheet(wb, ws, table.name);
      } catch (tErr) {
        // Tabela pode não existir ainda
        const ws = XLSX.utils.json_to_sheet([{ info: `Tabela não encontrada: ${tErr.message}` }]);
        XLSX.utils.book_append_sheet(wb, ws, table.name);
      }
    }

    // Aba de metadados
    const meta = XLSX.utils.json_to_sheet([{
      Sistema: 'FlyingManager',
      Versao: '0.03',
      Data_Backup: new Date().toLocaleString('pt-BR'),
      Gerado_Por: req.user?.nome || req.user?.email || 'superadmin'
    }]);
    XLSX.utils.book_append_sheet(wb, meta, 'Info_Backup');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `flyingmanager_backup_${timestamp}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);

    // Log da ação de backup
    try {
      await ActivityLog.create({
        usuario_id: req.user?.id || null,
        usuario_nome: req.user?.nome || req.user?.email || 'superadmin',
        usuario_role: req.user?.role || 'superadmin',
        action: 'GERAR_BACKUP_EXCEL',
        entity_type: 'sistema',
        entity_id: null,
        details: { filename, tabelas: tables.length },
        ip: req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || null
      });
    } catch (_) {}

    return res.send(buffer);
  } catch (err) {
    console.error('[AdminController.downloadBackup]', err);
    return res.status(500).json({ error: 'Erro ao gerar backup Excel.', detail: err.message });
  }
};

/**
 * Restaura dados a partir de um arquivo Excel enviado via multipart.
 * Estratégia: COMPLETA — apaga e reimporta tabela por tabela.
 */
exports.uploadRestore = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }

    const wb = XLSX.read(req.file.buffer, { type: 'buffer' });

    const tableMap = {
      'Campeonatos':        { table: 'campeonatos',                pkCols: ['id'] },
      'Ligas':              { table: 'ligas',                      pkCols: ['id'] },
      'Sponsors':           { table: 'sponsors',                   pkCols: ['id'] },
      'Patrocinadores_Vinc':{ table: 'campeonato_patrocinadores',  pkCols: ['id'] },
      'Participantes':      { table: 'campeonato_participantes',   pkCols: ['id'] },
      'Batalhas':           { table: 'batalhas',                   pkCols: ['id'] },
      'Batalha_Participantes': { table: 'batalha_participantes',   pkCols: ['id'] },
      'Votos':              { table: 'votos',                      pkCols: ['id'] },
      'Liga_Campeonatos':   { table: 'liga_campeonatos',           pkCols: ['id'] },
      'Liga_Pontuacoes':    { table: 'liga_pontuacoes',            pkCols: ['id'] },
      'Solicitacoes_Part':  { table: 'solicitacao_participacaos',  pkCols: ['id'] },
      'Solicitacoes_Creator':{ table: 'solicitacao_creators',      pkCols: ['id'] },
      'Permissoes':         { table: 'campeonato_permissaos',      pkCols: ['id'] },
    };
    // Nota: Usuarios NÃO são restaurados via backup para proteger senhas e o superadmin.

    const report = [];

    for (const [sheetName, config] of Object.entries(tableMap)) {
      if (!wb.SheetNames.includes(sheetName)) continue;

      const ws = wb.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(ws);

      if (!rows.length || (rows.length === 1 && rows[0].info)) {
        report.push({ tabela: config.table, status: 'vazia', registros: 0 });
        continue;
      }

      try {
        // Limpa a tabela e reinsere
        await sequelize.query(`DELETE FROM ${config.table}`);

        for (const row of rows) {
          // Remove campos undefined/null problemáticos
          const cleanRow = Object.fromEntries(
            Object.entries(row).filter(([_, v]) => v !== undefined)
          );
          const cols = Object.keys(cleanRow).join(', ');
          const vals = Object.values(cleanRow).map(v =>
            v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`
          ).join(', ');
          await sequelize.query(`INSERT OR IGNORE INTO ${config.table} (${cols}) VALUES (${vals})`);
        }

        report.push({ tabela: config.table, status: 'restaurado', registros: rows.length });
      } catch (tableErr) {
        report.push({ tabela: config.table, status: 'erro', erro: tableErr.message });
      }
    }

    // Log da restauração
    try {
      await ActivityLog.create({
        usuario_id: req.user?.id || null,
        usuario_nome: req.user?.nome || req.user?.email || 'superadmin',
        usuario_role: req.user?.role || 'superadmin',
        action: 'RESTAURAR_BANCO',
        entity_type: 'sistema',
        details: { tabelas_restauradas: report.length },
        ip: req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || null
      });
    } catch (_) {}

    return res.json({
      message: 'Restauração concluída.',
      aviso: 'Usuários NÃO foram alterados por segurança.',
      report
    });
  } catch (err) {
    console.error('[AdminController.uploadRestore]', err);
    return res.status(500).json({ error: 'Erro ao restaurar backup.', detail: err.message });
  }
};

/**
 * Estatísticas resumidas dos logs (para dashboard do admin)
 */
exports.getLogStats = async (req, res) => {
  try {
    const total = await ActivityLog.count();
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const hoje_count = await ActivityLog.count({ where: { created_at: { [Op.gte]: hoje } } });

    const top_actions = await sequelize.query(
      `SELECT action, COUNT(*) as total FROM activity_logs GROUP BY action ORDER BY total DESC LIMIT 10`,
      { type: sequelize.QueryTypes.SELECT }
    );

    const top_users = await sequelize.query(
      `SELECT usuario_nome, usuario_role, COUNT(*) as total FROM activity_logs WHERE usuario_nome IS NOT NULL GROUP BY usuario_nome, usuario_role ORDER BY total DESC LIMIT 5`,
      { type: sequelize.QueryTypes.SELECT }
    );

    return res.json({ total, hoje: hoje_count, top_actions, top_users });
  } catch (err) {
    console.error('[AdminController.getLogStats]', err);
    return res.status(500).json({ error: 'Erro ao buscar estatísticas.' });
  }
};
