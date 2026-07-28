const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SolicitacaoCreator = sequelize.define('SolicitacaoCreator', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },
  mensagem: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pendente', 'aprovado', 'rejeitado'),
    allowNull: false,
    defaultValue: 'pendente'
  },
  resposta_admin: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'solicitacoes_creator'
});

module.exports = SolicitacaoCreator;
