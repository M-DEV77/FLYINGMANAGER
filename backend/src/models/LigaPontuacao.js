const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LigaPontuacao = sequelize.define('LigaPontuacao', {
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
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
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
  },
  pontos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  colocacao: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'liga_pontuacoes'
});

module.exports = LigaPontuacao;
