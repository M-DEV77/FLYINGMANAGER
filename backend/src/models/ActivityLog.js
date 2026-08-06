const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ActivityLog = sequelize.define('ActivityLog', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    usuario_nome: {
      type: DataTypes.STRING,
      allowNull: true
    },
    usuario_role: {
      type: DataTypes.STRING,
      allowNull: true
    },
    action: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    entity_type: {
      type: DataTypes.STRING(60),
      allowNull: true
    },
    entity_id: {
      type: DataTypes.STRING(60),
      allowNull: true
    },
    details: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const raw = this.getDataValue('details');
        try { return raw ? JSON.parse(raw) : null; } catch { return raw; }
      },
      set(value) {
        this.setDataValue('details', value ? JSON.stringify(value) : null);
      }
    },
    ip: {
      type: DataTypes.STRING(60),
      allowNull: true
    }
  }, {
    tableName: 'activity_logs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  return ActivityLog;
};
