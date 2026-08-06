const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CampeonatoPermissao = sequelize.define('CampeonatoPermissao', {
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
  permissao: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'gerenciar'
  }
}, {
  tableName: 'campeonato_permissoes'
});

module.exports = CampeonatoPermissao;
