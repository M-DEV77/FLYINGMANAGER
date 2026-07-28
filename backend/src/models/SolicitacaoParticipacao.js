const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SolicitacaoParticipacao = sequelize.define('SolicitacaoParticipacao', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  campeonato_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'campeonatos',
      key: 'id'
    }
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },
  tipo: {
    type: DataTypes.ENUM('solicitacao', 'convite'),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pendente', 'aprovado', 'rejeitado'),
    allowNull: false,
    defaultValue: 'pendente'
  },
  mensagem: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'solicitacoes_participacao'
});

module.exports = SolicitacaoParticipacao;
