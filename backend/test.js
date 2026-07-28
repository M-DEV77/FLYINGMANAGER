const { Sequelize } = require('sequelize');
const sequelize = new Sequelize({ dialect: 'sqlite', storage: 'src/database.sqlite' });
sequelize.query('PRAGMA table_info(campeonatos);')
  .then(res => {
    console.log("Columns:", res[0].map(c => c.name));
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
