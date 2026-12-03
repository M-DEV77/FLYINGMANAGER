require('dotenv').config();
const express = require('express');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { sequelize } = require('./models');
const apiRoutes = require('./routes/api');
const setupBattleSocket = require('./sockets/battleSocket');
const activityLogger = require('./middlewares/activityLogger');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // In production, replace with specific domain
    methods: ['GET', 'POST']
  }
});

// Middlewares
app.use(cors());
app.use(express.json());

// Ensure upload directories exist
const fs = require('fs');
['avatars', 'championships', 'leagues', 'general'].forEach(subDir => {
  const dirPath = path.join(__dirname, '../uploads', subDir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
});

// CORS middleware for static assets
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Serve root uploads and subdirectories
const uploadsBasePath = path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsBasePath));

// Dynamic fallback route if express.static misses (handles path mismatches cleanly)
app.get('/uploads/*', (req, res) => {
  const filename = path.basename(req.params[0] || req.path);
  const possiblePaths = [
    path.join(uploadsBasePath, filename),
    path.join(uploadsBasePath, 'avatars', filename),
    path.join(uploadsBasePath, 'championships', filename),
    path.join(uploadsBasePath, 'leagues', filename),
    path.join(uploadsBasePath, 'general', filename)
  ];

  for (const filePath of possiblePaths) {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      return res.sendFile(filePath);
    }
  }

  return res.status(404).send('Imagem não encontrada');
});

// Activity logging middleware (non-blocking, must run before routes to patch res.json)
app.use(activityLogger);

// Routes
app.use('/api', apiRoutes);
// Root endpoint
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'FLYINGMANAGER API is running', time: new Date() });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', time: new Date() });
});

// Setup WebSockets
setupBattleSocket(io);
app.set('io', io);

const PORT = process.env.PORT || 5000;

// Sync database and start server
async function startServer() {
  try {
    await sequelize.sync({ force: false });
    console.log('Database connected successfully.');

    // Safely add missing columns to SQLite database if they don't exist yet
    try {
      await sequelize.query("ALTER TABLE usuarios ADD COLUMN foto_url VARCHAR(255);");
      console.log("Column 'foto_url' successfully verified/added to 'usuarios'.");
    } catch (colErr) {
      // Column already exists, ignore
    }

    try {
      await sequelize.query("ALTER TABLE campeonato_participantes ADD COLUMN is_bypass BOOLEAN DEFAULT false;");
      console.log("Column 'is_bypass' successfully verified/added to 'campeonato_participantes'.");
    } catch (colErr) {
      // Column already exists, ignore
    }

    try {
      await sequelize.query("ALTER TABLE campeonatos ADD COLUMN arte_url VARCHAR(255);");
      console.log("Column 'arte_url' successfully verified/added to 'campeonatos'.");
    } catch (colErr) {
      // Column already exists, ignore
    }

    try {
      await sequelize.query("ALTER TABLE campeonatos ADD COLUMN cor_lado_a VARCHAR(255) DEFAULT '#ff9500';");
      console.log("Column 'cor_lado_a' successfully added to 'campeonatos'.");
    } catch (colErr) {}

    try {
      await sequelize.query("ALTER TABLE campeonatos ADD COLUMN cor_lado_b VARCHAR(255) DEFAULT '#007aff';");
      console.log("Column 'cor_lado_b' successfully added to 'campeonatos'.");
    } catch (colErr) {}

    try {
      await sequelize.query("ALTER TABLE campeonatos ADD COLUMN tempo_slider_patrocinadores INTEGER DEFAULT 5;");
      console.log("Column 'tempo_slider_patrocinadores' successfully added to 'campeonatos'.");
    } catch (colErr) {}

    // Add unified profile columns to usuarios table
    const profileColumns = [
      { name: 'apelido', type: 'VARCHAR(255)' },
      { name: 'nome_artistico', type: 'VARCHAR(255)' },
      { name: 'crew_grupo', type: 'VARCHAR(255)' },
      { name: 'idade', type: 'INTEGER' },
      { name: 'resumo_artistico', type: 'TEXT' },
      { name: 'altura', type: 'DECIMAL(5,2)' },
      { name: 'peso', type: 'DECIMAL(5,2)' },
      { name: 'nacionalidade', type: 'VARCHAR(255)' }
    ];

    for (const col of profileColumns) {
      try {
        await sequelize.query(`ALTER TABLE usuarios ADD COLUMN ${col.name} ${col.type};`);
        console.log(`Column '${col.name}' added to 'usuarios'.`);
      } catch (colErr) {
        // Column already exists, ignore
      }
    }

    // Add status column to campeonatos
    try {
      await sequelize.query("ALTER TABLE campeonatos ADD COLUMN status VARCHAR(255) DEFAULT 'aberto';");
      console.log("Column 'status' added to 'campeonatos'.");
    } catch (colErr) {
      // Column already exists, ignore
    }

    // Add is_master column to sponsors
    try {
      await sequelize.query("ALTER TABLE sponsors ADD COLUMN is_master BOOLEAN DEFAULT false;");
      console.log("Column 'is_master' added to 'sponsors'.");
    } catch (colErr) {}

    // Create activity_logs table if not exists
    try {
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS activity_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          usuario_id INTEGER,
          usuario_nome VARCHAR(255),
          usuario_role VARCHAR(60),
          action VARCHAR(100) NOT NULL,
          entity_type VARCHAR(60),
          entity_id VARCHAR(60),
          details TEXT,
          ip VARCHAR(60),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log("Tabela 'activity_logs' verificada/criada com sucesso.");
    } catch (colErr) {
      console.error("Erro ao criar tabela activity_logs:", colErr.message);
    }

    // Add plan columns to usuarios
    try {
      await sequelize.query("ALTER TABLE usuarios ADD COLUMN plano_max_chaveamento INTEGER DEFAULT 4;");
      console.log("Column 'plano_max_chaveamento' added to 'usuarios'.");
    } catch (colErr) {}

    try {
      await sequelize.query("ALTER TABLE usuarios ADD COLUMN plano_status VARCHAR(255) DEFAULT 'gratis';");
      console.log("Column 'plano_status' added to 'usuarios'.");
    } catch (colErr) {}
    
    // Migrate roles to Portuguese
    try {
      await sequelize.query("UPDATE usuarios SET role = 'dancarino' WHERE role = 'dancer'");
      await sequelize.query("UPDATE usuarios SET role = 'jurado' WHERE role = 'judge'");
      await sequelize.query("UPDATE usuarios SET role = 'producao' WHERE role = 'production'");
      await sequelize.query("UPDATE usuarios SET role = 'apresentador' WHERE role = 'presenter'");
      
      await sequelize.query("UPDATE campeonato_participantes SET role = 'dancarino' WHERE role = 'dancer'");
      await sequelize.query("UPDATE campeonato_participantes SET role = 'jurado' WHERE role = 'judge'");
      await sequelize.query("UPDATE campeonato_participantes SET role = 'producao' WHERE role = 'production'");
      await sequelize.query("UPDATE campeonato_participantes SET role = 'apresentador' WHERE role = 'presenter'");
      console.log("Roles migrated to Portuguese.");
    } catch (e) {
      console.error("Error migrating roles", e);
    }

    // Garante o superadmin definido nas variáveis de ambiente (SUPERADMIN_EMAIL / SUPERADMIN_SENHA).
    // Sem SUPERADMIN_EMAIL nada é feito. A senha só é usada para criar o usuário se ele ainda não existir.
    try {
      const { Usuario } = require('./models');
      const bcrypt = require('bcryptjs');
      const { SUPERADMIN } = require('./config/env');
      if (SUPERADMIN.email) {
        const adminUser = await Usuario.findOne({ where: { email: SUPERADMIN.email } });
        if (adminUser) {
          if (adminUser.role !== 'superadmin') {
            adminUser.role = 'superadmin';
            await adminUser.save();
            console.log('✅ Permissão de superadmin restaurada.');
          }
        } else if (SUPERADMIN.senha) {
          const senha_hash = await bcrypt.hash(SUPERADMIN.senha, await bcrypt.genSalt(10));
          await Usuario.create({
            nome: SUPERADMIN.nome,
            email: SUPERADMIN.email,
            senha_hash,
            role: 'superadmin',
            telefone: SUPERADMIN.telefone
          });
          console.log('🚀 Usuário superadmin criado a partir das variáveis de ambiente.');
        } else {
          console.warn('⚠️  SUPERADMIN_EMAIL definido, mas o usuário não existe e SUPERADMIN_SENHA está vazio: superadmin não criado.');
        }
      }
    } catch (adminErr) {
      console.error('Erro ao verificar/restaurar usuário superadmin:', adminErr);
    }

    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to database or start server:', error);
  }
}

startServer();
