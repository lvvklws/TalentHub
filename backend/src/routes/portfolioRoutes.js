const Router = require('express');
const router = new Router();
const controller = require('../controllers/portfolioController');
const authMiddleware = require('../middleware/authMiddleware');

// GET
router.get('/feed', authMiddleware, controller.getProjectsFeed);

router.get('/:id', controller.getPortfolio);

// POST (Добавление)
router.put('/', authMiddleware, controller.updatePortfolio);

router.post('/project', authMiddleware, controller.addProject);
router.post('/certificate', authMiddleware, controller.addCertificate);
router.post('/achievement', authMiddleware, controller.addAchievement);

// DELETE
router.delete('/project/:id', authMiddleware, controller.deleteProject);
router.delete('/certificate/:id', authMiddleware, controller.deleteCertificate);
router.delete('/achievement/:id', authMiddleware, controller.deleteAchievement);

module.exports = router;