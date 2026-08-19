const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Usuario = sequelize.define('Usuario', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  senha_hash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  telefone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  endereco: {
    type: DataTypes.STRING,
    allowNull: true
  },
  role: {
    type: DataTypes.ENUM('superadmin', 'creator', 'dancer', 'judge', 'dj', 'mc', 'production'),
    allowNull: false,
    defaultValue: 'dancer'
  },
  foto_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  galeria_fotos: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Perfil artístico global (preenchido uma única vez)
  apelido: {
    type: DataTypes.STRING,
    allowNull: true
  },
  nome_artistico: {
    type: DataTypes.STRING,
    allowNull: true
  },
  crew_grupo: {
    type: DataTypes.STRING,
    allowNull: true
  },
  idade: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  resumo_artistico: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  altura: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  peso: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  nacionalidade: {
    type: DataTypes.STRING,
    allowNull: true
  },
  plano_max_chaveamento: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 4
  },
  plano_status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'gratis'
  }
}, {
  tableName: 'usuarios'
});

module.exports = Usuario;
