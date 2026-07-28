const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CampeonatoPatrocinador = sequelize.define('CampeonatoPatrocinador', {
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
  sponsor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'sponsors',
      key: 'id'
    }
  },
  tipo_apoio: {
    type: DataTypes.STRING, // e.g. "Financeiro", "Material", "Divulgacao", etc.
    allowNull: false,
    defaultValue: "Financeiro"
  },
  valor_apoio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  descricao_ajuda: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'campeonato_patrocinadores'
});

module.exports = CampeonatoPatrocinador;
