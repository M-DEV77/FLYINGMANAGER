const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LigaCampeonato = sequelize.define('LigaCampeonato', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  liga_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'ligas',
      key: 'id'
    }
  },
  campeonato_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'campeonatos',
      key: 'id'
    }
  }
}, {
  tableName: 'liga_campeonatos'
});

module.exports = LigaCampeonato;
