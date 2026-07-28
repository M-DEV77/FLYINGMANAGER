const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CampeonatoParticipante = sequelize.define('CampeonatoParticipante', {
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
  role: {
    type: DataTypes.ENUM('dancer', 'judge', 'dj', 'mc', 'production'),
    allowNull: false
  },
  sub_role: {
    type: DataTypes.STRING, // e.g. "Coordenador de Palco", "Segurança", "Staff" (only for production)
    allowNull: true
  },
  status_cadastro: {
    type: DataTypes.ENUM('pendente', 'concluido'),
    allowNull: false,
    defaultValue: 'pendente'
  },
  cache_valor: {
    type: DataTypes.DECIMAL(10, 2), // for staff, judges, djs, mcs
    allowNull: false,
    defaultValue: 0.00
  },
  status_pagamento: {
    type: DataTypes.ENUM('Pendente', 'Adiantado', 'Pago', 'Isento'),
    allowNull: false,
    defaultValue: 'Pendente'
  },
  // Profile details for Dancers / Judges / DJs / MCs (specific to this tournament or copied at signup)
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
    type: DataTypes.DECIMAL(5, 2), // e.g., 1.75
    allowNull: true
  },
  peso: {
    type: DataTypes.DECIMAL(5, 2), // e.g., 70.5
    allowNull: true
  },
  nacionalidade: {
    type: DataTypes.STRING,
    allowNull: true
  },
  is_bypass: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: 'campeonato_participantes'
});

module.exports = CampeonatoParticipante;
