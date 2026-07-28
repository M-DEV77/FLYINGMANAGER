const { Sequelize } = require('sequelize');
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite'
});

async function run() {
  try {
    const [results, metadata] = await sequelize.query("PRAGMA table_info(campeonatos);");
    console.log(results);
  } catch (err) {
    console.error(err);
  }
}
run();
