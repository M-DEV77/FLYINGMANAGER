const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'src/database.sqlite',
  dialectModule: require('@vscode/sqlite3'),
  logging: false
});

async function run() {
  try {
    await sequelize.authenticate();
    console.log("Connected to database.");
    
    // Update usuarios
    await sequelize.query("UPDATE usuarios SET role = 'dancarino' WHERE role = 'dancer'");
    await sequelize.query("UPDATE usuarios SET role = 'jurado' WHERE role = 'judge'");
    await sequelize.query("UPDATE usuarios SET role = 'producao' WHERE role = 'production'");
    await sequelize.query("UPDATE usuarios SET role = 'apresentador' WHERE role = 'presenter'");

    // Update campeonato_participantes
    await sequelize.query("UPDATE campeonato_participantes SET role = 'dancarino' WHERE role = 'dancer'");
    await sequelize.query("UPDATE campeonato_participantes SET role = 'jurado' WHERE role = 'judge'");
    await sequelize.query("UPDATE campeonato_participantes SET role = 'producao' WHERE role = 'production'");
    await sequelize.query("UPDATE campeonato_participantes SET role = 'apresentador' WHERE role = 'presenter'");

    console.log("Database roles successfully updated to Portuguese standard.");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

run();
