const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Campeonato = sequelize.define('Campeonato', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  criador_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },
  data: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  local: {
    type: DataTypes.STRING,
    allowNull: false
  },
  tipo_danca: {
    type: DataTypes.STRING,
    allowNull: false
  },
  duracao_horas: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 4
  },
  limite_dancarinos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 16
  },
  quantidade_jurados: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3
  },
  formato_disputa: {
    type: DataTypes.STRING, // e.g. "1x1", "2x2"
    allowNull: false,
    defaultValue: "1x1"
  },
  tamanho_chaveamento: {
    type: DataTypes.INTEGER, // e.g. 4, 8, 16
    allowNull: false,
    defaultValue: 8
  },
  vagas_bypass: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  tempo_round_segundos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 45
  },
  tempo_intervalo_segundos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 15
  },
  quantidade_rounds_classificacao: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  quantidade_rounds_chaveamento: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 2
  },
  preco_inscricao: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  formato_premiacao: {
    type: DataTypes.ENUM('fixo', 'rateio'),
    allowNull: false,
    defaultValue: 'fixo'
  },
  taxa_rateio_organizacao: {
    type: DataTypes.DECIMAL(5, 2), // percentage, e.g., 20.00%
    allowNull: false,
    defaultValue: 0.00
  },
  arte_url: {
    type: DataTypes.STRING,
    allowNull: true
  },
  cor_lado_a: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: '#ff9500'
  },
  cor_lado_b: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: '#007aff'
  },
  status: {
    type: DataTypes.ENUM('aberto', 'fechado', 'em_andamento', 'finalizado'),
    allowNull: false,
    defaultValue: 'aberto'
  },
  tempo_slider_patrocinadores: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 5
  }
}, {
  tableName: 'campeonatos'
});

module.exports = Campeonato;
