const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Voto = sequelize.define('Voto', {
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
  round_numero: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  jurado_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },
  dancarino_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },
  nota_corpo: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  nota_mente: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  nota_alma: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  nota_total: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: false,
    defaultValue: 0.00
  }
}, {
  tableName: 'votos'
});

module.exports = Voto;
