const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Determina o tipo por parâmetro de URL (query), header ou corpo da requisição
    const rawType = req.query?.type || req.headers?.['x-upload-type'] || req.body?.type || 'general';
    const uploadType = String(rawType).toLowerCase();

    let folder = 'general';
    if (['avatar', 'avatars', 'dancer', 'dancers', 'perfil', 'user', 'profile'].includes(uploadType)) {
      folder = 'avatars';
    } else if (['championship', 'championships', 'arte', 'poster', 'banner'].includes(uploadType)) {
      folder = 'championships';
    } else if (['league', 'leagues', 'logo'].includes(uploadType)) {
      folder = 'leagues';
    }

    const dir = path.join(__dirname, '../../uploads', folder);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    file.targetFolder = folder;
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname).toLowerCase());
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp|gif/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Apenas imagens sao permitidas (jpeg, jpg, png, webp, gif).'));
  }
});

module.exports = upload;
