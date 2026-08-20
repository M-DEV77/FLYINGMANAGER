const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Conquista = sequelize.define('Conquista', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false
    },
    detalhe: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    foto_url: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    tableName: 'conquistas',
    timestamps: true
  });

  return Conquista;
};
