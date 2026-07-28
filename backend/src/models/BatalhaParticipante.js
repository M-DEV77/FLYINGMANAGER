const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BatalhaParticipante = sequelize.define('BatalhaParticipante', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  batalha_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'batalhas',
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
  score_acumulado: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  }
}, {
  tableName: 'batalha_participantes'
});

module.exports = BatalhaParticipante;
