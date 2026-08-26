const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Batalha = sequelize.define('Batalha', {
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
  fase: {
    type: DataTypes.ENUM('eliminatoria', 'chaves'),
    allowNull: false,
    defaultValue: 'eliminatoria'
  },
  status: {
    type: DataTypes.ENUM('pendente', 'ativa', 'encerrada'),
    allowNull: false,
    defaultValue: 'pendente'
  },
  round_atual: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  bracket_slot: {
    type: DataTypes.INTEGER, // Identificador de posição na árvore de chaves
    allowNull: true
  },
  musica_atual: {
    type: DataTypes.STRING,
    allowNull: true
  },
  detalhes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'batalhas'
});

module.exports = Batalha;
