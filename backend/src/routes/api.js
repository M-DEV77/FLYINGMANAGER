const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const ChampionshipController = require('../controllers/ChampionshipController');
const BattleController = require('../controllers/BattleController');
const ParticipationController = require('../controllers/ParticipationController');
const LeagueController = require('../controllers/LeagueController');
const MasterSponsorController = require('../controllers/MasterSponsorController');
const AdminController = require('../controllers/AdminController');
const auth = require('../middlewares/auth');
const { requireCreator } = require('../middlewares/auth');
const { requireSuperAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const multer = require('multer');
const uploadMemory = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

// Master Sponsors Routes
router.get('/sponsors/master', auth, (req, res) => MasterSponsorController.listMaster(req, res));
router.post('/sponsors/master', auth, requireSuperAdmin, (req, res) => MasterSponsorController.createMaster(req, res));
router.put('/sponsors/master/:id', auth, requireSuperAdmin, (req, res) => MasterSponsorController.updateMaster(req, res));
router.delete('/sponsors/master/:id', auth, requireSuperAdmin, (req, res) => MasterSponsorController.deleteMaster(req, res));

// Championship Permissions Routes
router.get('/championships/:id/permissions', auth, (req, res) => ChampionshipController.getPermissions(req, res));
router.post('/championships/:id/permissions', auth, (req, res) => ChampionshipController.addPermission(req, res));
router.delete('/championships/:id/permissions/:userId', auth, (req, res) => ChampionshipController.removePermission(req, res));

// Image upload route
router.post('/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }
    const folder = req.file.targetFolder || 'general';
    const host = req.get('host') || 'localhost:5000';
    const protocol = req.protocol || 'http';
    const relativeUrl = `/uploads/${folder}/${req.file.filename}`;
    const fullUrl = `${protocol}://${host}${relativeUrl}`;
    return res.json({ imageUrl: relativeUrl, relativeUrl, fullUrl });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao fazer upload da imagem.' });
  }
});

// Auth Routes
router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);
router.get('/auth/me', auth, AuthController.getMe);
router.put('/auth/profile', auth, AuthController.updateProfile);
router.post('/auth/conquistas', auth, AuthController.addConquista);
router.delete('/auth/conquistas/:id', auth, AuthController.deleteConquista);
router.get('/users/dancers', auth, AuthController.listDancers);
router.get('/users/all', auth, AuthController.listPublicUsers);

// Portfólio público compartilhável (sem autenticação)
router.get('/public/portfolio/:id', AuthController.getPublicPortfolio);

// Championship Routes
router.post('/championships', auth, requireCreator, ChampionshipController.create);
router.get('/championships', auth, ChampionshipController.list);
router.get('/championships/public', auth, ChampionshipController.listAll);
router.get('/championships/:id', ChampionshipController.getDetails);
router.put('/championships/:id', auth, ChampionshipController.update);
router.delete('/championships/:id', auth, ChampionshipController.delete);
router.post('/championships/:id/sponsors', auth, ChampionshipController.addSponsor);
router.put('/championships/:id/sponsors/:linkId', auth, ChampionshipController.updateSponsor);
router.delete('/championships/:id/sponsors/:linkId', auth, ChampionshipController.deleteSponsor);
router.post('/championships/:id/participants', auth, ChampionshipController.addParticipant);
router.get('/championships/:id/finance', auth, ChampionshipController.getFinancialSummary);

// Participation / Invites Routes
router.post('/championships/:id/request-participation', auth, ParticipationController.requestParticipation);
router.post('/championships/:id/invite', auth, ParticipationController.inviteUser);
router.post('/championships/:id/invite-all', auth, ParticipationController.inviteAllUsers);
router.get('/championships/:id/participation-requests', auth, ParticipationController.listRequests);
router.put('/participation-requests/:requestId/respond', auth, ParticipationController.respondRequest);
router.get('/my-invites', auth, ParticipationController.listMyInvites);

// Complete registration (via QR code)
router.get('/participants/:participantId/profile', ChampionshipController.getParticipantProfile);
router.post('/participants/:participantId/complete', ChampionshipController.completeRegistration);
router.post('/participants/:participantId/toggle-bypass', auth, ChampionshipController.toggleBypass);
router.put('/participants/:participantId', auth, ChampionshipController.updateParticipant);
router.delete('/participants/:participantId', auth, ChampionshipController.deleteParticipant);
router.post('/championships/:id/generate-eliminatory', auth, ChampionshipController.generateEliminatory);

// Battle / Bracket Routes
router.post('/battles', auth, BattleController.create);
router.get('/battles/:id', BattleController.getBattle);
router.put('/battles/:id/status', auth, (req, res) => BattleController.updateStatus(req, res));
router.post('/battles/generate-bracket', auth, (req, res) => BattleController.generateBracket(req, res));
router.post('/championships/:campeonato_id/advance-winners', auth, (req, res) => BattleController.advanceWinnersRoute(req, res));
router.post('/championships/:campeonato_id/reset-bracket', auth, (req, res) => BattleController.resetBracket(req, res));
router.get('/championships/:campeonato_id/eliminatory-scoreboard', auth, (req, res) => BattleController.getEliminatoryScoreboard(req, res));

// League Routes
router.post('/leagues', auth, requireCreator, LeagueController.create);
router.get('/leagues', auth, LeagueController.list);
router.get('/leagues/:id', auth, LeagueController.getDetails);
router.put('/leagues/:id', auth, LeagueController.update);
router.delete('/leagues/:id', auth, LeagueController.delete);
router.post('/leagues/:id/championships', auth, LeagueController.addChampionship);
router.delete('/leagues/:id/championships/:campId', auth, LeagueController.removeChampionship);
router.get('/leagues/:id/ranking', auth, LeagueController.getRanking);
router.post('/leagues/:id/register-points', auth, LeagueController.registerPoints);

// Admin-only routes
router.get('/admin/users', auth, requireSuperAdmin, AuthController.listAll);
router.delete('/admin/users/:id', auth, requireSuperAdmin, AuthController.deleteUser);
router.put('/admin/users/:id/role', auth, requireSuperAdmin, AuthController.changeRole);
router.put('/admin/users/:id/plan', auth, requireSuperAdmin, AuthController.updateUserPlan);

// Creator Request routes
router.post('/request-creator', auth, AuthController.requestCreator);
router.get('/my-creator-request', auth, AuthController.myCreatorRequest);
router.get('/admin/creator-requests', auth, requireSuperAdmin, AuthController.listCreatorRequests);
router.put('/admin/creator-requests/:id/respond', auth, requireSuperAdmin, AuthController.respondCreatorRequest);

// Activity Logs & Backup (superadmin only)
router.get('/admin/activity-logs', auth, requireSuperAdmin, AdminController.getLogs);
router.delete('/admin/activity-logs', auth, requireSuperAdmin, AdminController.deleteLogs);
router.get('/admin/activity-logs/stats', auth, requireSuperAdmin, AdminController.getLogStats);
router.get('/admin/backup/excel', auth, requireSuperAdmin, AdminController.downloadBackup);
router.post('/admin/backup/restore', auth, requireSuperAdmin, uploadMemory.single('backup'), AdminController.uploadRestore);

module.exports = router;
