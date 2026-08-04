const { Sequelize } = require('sequelize');
const path = require('path');
const sqlite3Mock = require('./sqlite3-mock');

// Polyfill findByPk for compatibility with older Sequelize versions (v3) used in the project
if (Sequelize && Sequelize.Model && Sequelize.Model.prototype && !Sequelize.Model.prototype.findByPk) {
  Sequelize.Model.prototype.findByPk = function(id, options) {
    return this.findById(id, options);
  };
}

// Polyfill Op for compatibility with older Sequelize versions (v3) where Sequelize.Op does not exist
if (Sequelize && !Sequelize.Op) {
  Sequelize.Op = {
    in: '$in',
    ne: '$ne',
    eq: '$eq',
    not: '$not',
    or: '$or',
    and: '$and',
    gt: '$gt',
    gte: '$gte',
    lt: '$lt',
    lte: '$lte',
    like: '$like'
  };
}

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || path.join(__dirname, '../../database.sqlite'),
  logging: false, // Set to console.log to see SQL queries in dev
  dialectModule: sqlite3Mock,
  define: {
    timestamps: true, // Auto adds createdAt and updatedAt
    underscored: true // database fields use snake_case
  }
});

// Global hook to translate Sequelize virtual camelCase timestamps ('createdAt', 'updatedAt') 
// into database snake_case columns ('created_at', 'updated_at') in ORDER BY clauses, 
// fixing compatibility issue with Sequelize v3 and underscored: true configuration.
sequelize.addHook('beforeFind', (options) => {
  if (options.order && Array.isArray(options.order)) {
    options.order = options.order.map(orderItem => {
      if (Array.isArray(orderItem)) {
        return orderItem.map(field => {
          if (field === 'createdAt') return 'created_at';
          if (field === 'updatedAt') return 'updated_at';
          return field;
        });
      }
      return orderItem;
    });
  }
});

module.exports = sequelize;
