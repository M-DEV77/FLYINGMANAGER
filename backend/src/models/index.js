const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Campeonato = require('./Campeonato');
const Sponsor = require('./Sponsor');
const CampeonatoPatrocinador = require('./CampeonatoPatrocinador');
const CampeonatoParticipante = require('./CampeonatoParticipante');
const Batalha = require('./Batalha');
const BatalhaParticipante = require('./BatalhaParticipante');
const Voto = require('./Voto');
const Liga = require('./Liga');
const LigaCampeonato = require('./LigaCampeonato');
const LigaPontuacao = require('./LigaPontuacao');
const SolicitacaoParticipacao = require('./SolicitacaoParticipacao');
const SolicitacaoCreator = require('./SolicitacaoCreator');
const CampeonatoPermissao = require('./CampeonatoPermissao');
const ActivityLog = require('./ActivityLog')(sequelize);
const Conquista = require('./Conquista')(sequelize);
// Associations

// Creator -> Campeonato
Usuario.hasMany(Campeonato, { foreignKey: 'criador_id', as: 'campeonatosCriados' });
Campeonato.belongsTo(Usuario, { foreignKey: 'criador_id', as: 'criador' });

// Usuario -> Conquistas
Usuario.hasMany(Conquista, { foreignKey: 'usuario_id', as: 'conquistas' });
Conquista.belongsTo(Usuario, { foreignKey: 'usuario_id' });

// Campeonato -> Permissões de Colaboradores (CampeonatoPermissao)
Campeonato.hasMany(CampeonatoPermissao, { foreignKey: 'campeonato_id', as: 'permissoes' });
CampeonatoPermissao.belongsTo(Campeonato, { foreignKey: 'campeonato_id' });

Usuario.hasMany(CampeonatoPermissao, { foreignKey: 'usuario_id', as: 'permissoesCampeonato' });
CampeonatoPermissao.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuarioPermitido' });

// Campeonato -> Patrocinadores (N:M via CampeonatoPatrocinador)
Campeonato.hasMany(CampeonatoPatrocinador, { foreignKey: 'campeonato_id', as: 'patrocinadoresVinculados' });
CampeonatoPatrocinador.belongsTo(Campeonato, { foreignKey: 'campeonato_id' });

Sponsor.hasMany(CampeonatoPatrocinador, { foreignKey: 'sponsor_id', as: 'campeonatosApoiados' });
CampeonatoPatrocinador.belongsTo(Sponsor, { foreignKey: 'sponsor_id', as: 'detalhesSponsor' });

// Campeonato -> Participantes/Colaboradores (N:M via CampeonatoParticipante)
Campeonato.hasMany(CampeonatoParticipante, { foreignKey: 'campeonato_id', as: 'participantes' });
CampeonatoParticipante.belongsTo(Campeonato, { foreignKey: 'campeonato_id' });

Usuario.hasMany(CampeonatoParticipante, { foreignKey: 'usuario_id', as: 'participacoes' });
CampeonatoParticipante.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'detalhesUsuario' });

// Campeonato -> Batalhas
Campeonato.hasMany(Batalha, { foreignKey: 'campeonato_id', as: 'batalhas' });
Batalha.belongsTo(Campeonato, { foreignKey: 'campeonato_id' });

// Batalhas -> Participantes (N:M via BatalhaParticipante)
Batalha.hasMany(BatalhaParticipante, { foreignKey: 'batalha_id', as: 'competidores' });
BatalhaParticipante.belongsTo(Batalha, { foreignKey: 'batalha_id' });

Usuario.hasMany(BatalhaParticipante, { foreignKey: 'usuario_id', as: 'batalhasParticipadas' });
BatalhaParticipante.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'dançarino' });

// Batalha -> Votos
Batalha.hasMany(Voto, { foreignKey: 'batalha_id', as: 'votos' });
Voto.belongsTo(Batalha, { foreignKey: 'batalha_id' });

// Votos relationships
Usuario.hasMany(Voto, { foreignKey: 'jurado_id', as: 'votosDados' });
Voto.belongsTo(Usuario, { foreignKey: 'jurado_id', as: 'jurado' });

Usuario.hasMany(Voto, { foreignKey: 'dancarino_id', as: 'votosRecebidos' });
Voto.belongsTo(Usuario, { foreignKey: 'dancarino_id', as: 'dancarino' });

// Liga -> Creator
Usuario.hasMany(Liga, { foreignKey: 'criador_id', as: 'ligasCriadas' });
Liga.belongsTo(Usuario, { foreignKey: 'criador_id', as: 'criadorLiga' });

// Liga <-> Campeonato (N:M via LigaCampeonato)
Liga.hasMany(LigaCampeonato, { foreignKey: 'liga_id', as: 'campeonatosVinculados' });
LigaCampeonato.belongsTo(Liga, { foreignKey: 'liga_id' });

Campeonato.hasMany(LigaCampeonato, { foreignKey: 'campeonato_id', as: 'ligasVinculadas' });
LigaCampeonato.belongsTo(Campeonato, { foreignKey: 'campeonato_id' });

// Liga -> Pontuações
Liga.hasMany(LigaPontuacao, { foreignKey: 'liga_id', as: 'pontuacoes' });
LigaPontuacao.belongsTo(Liga, { foreignKey: 'liga_id' });

Usuario.hasMany(LigaPontuacao, { foreignKey: 'usuario_id', as: 'pontuacoesLiga' });
LigaPontuacao.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'dancarinoLiga' });

Campeonato.hasMany(LigaPontuacao, { foreignKey: 'campeonato_id', as: 'pontuacoesLiga' });
LigaPontuacao.belongsTo(Campeonato, { foreignKey: 'campeonato_id' });

// Solicitações de Participação
Campeonato.hasMany(SolicitacaoParticipacao, { foreignKey: 'campeonato_id', as: 'solicitacoes' });
SolicitacaoParticipacao.belongsTo(Campeonato, { foreignKey: 'campeonato_id' });

Usuario.hasMany(SolicitacaoParticipacao, { foreignKey: 'usuario_id', as: 'solicitacoesParticipacao' });
SolicitacaoParticipacao.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'solicitante' });

// Solicitações de Creator
Usuario.hasMany(SolicitacaoCreator, { foreignKey: 'usuario_id', as: 'solicitacoesCreator' });
SolicitacaoCreator.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'solicitanteCreator' });

module.exports = {
  sequelize,
  Usuario,
  Campeonato,
  Sponsor,
  CampeonatoPatrocinador,
  CampeonatoParticipante,
  Batalha,
  BatalhaParticipante,
  Voto,
  Liga,
  LigaCampeonato,
  LigaPontuacao,
  SolicitacaoParticipacao,
  SolicitacaoCreator,
  CampeonatoPermissao,
  ActivityLog,
  Conquista
};
