const Router = require('express');
const router = new Router();
const releaseController = require('../../controllers/release/releaseController');
const authMiddleware = require('../../middleware/authMiddleware');
const upload = require('../../middleware/uploadMiddleware');

router.post('/:projectId', 
  authMiddleware, 
  (req, res, next) => {
    upload.releases.single('file')(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            message: 'Файл слишком большой. Максимальный размер: 100MB' 
          });
        }
        return res.status(400).json({ 
          message: 'Ошибка загрузки файла', 
          error: err.message 
        });
      }
      next();
    });
  }, 
  releaseController.createRelease
);

router.get('/:projectId', releaseController.getProjectReleases);
router.get('/download/:releaseId', authMiddleware, releaseController.downloadRelease);
router.delete('/:releaseId', authMiddleware, releaseController.deleteRelease);

module.exports = router;