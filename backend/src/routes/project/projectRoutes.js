const Router = require('express');
const router = new Router();
const projectController = require('../../controllers/project/projectController');
const authMiddleware = require('../../middleware/authMiddleware');
const upload = require('../../middleware/uploadMiddleware');

router.get('/popular', projectController.getPopularProjects);
router.get('/recent', projectController.getRecentProjects);

router.post('/', 
  authMiddleware, 
  (req, res, next) => {
    upload.images.fields([
      { name: 'icon', maxCount: 1 },
      { name: 'coverImage', maxCount: 1 }
    ])(req, res, (err) => {
      if (err) {
        return res.status(400).json({ 
          message: 'Ошибка загрузки файлов', 
          error: err.message 
        });
      }
      next();
    });
  }, 
  projectController.createProject
);

router.put('/:id', authMiddleware, (req, res, next) => {
    upload.images.fields([
      { name: 'icon', maxCount: 1 },
      { name: 'coverImage', maxCount: 1 }
    ])(req, res, (err) => {
      if (err) {
        return res.status(400).json({ 
          message: 'Ошибка загрузки файлов', 
          error: err.message 
        });
      }
      next();
    });
  }, projectController.updateProject);

router.delete('/:id', authMiddleware, projectController.deleteProject);
router.get('/user/:userId', projectController.getUserProjects);
router.get('/:id', projectController.getProject);

module.exports = router;