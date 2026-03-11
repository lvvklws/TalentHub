const Router = require('express');
const router = new Router();
const postController = require('../../controllers/post/postController');
const authMiddleware = require('../../middleware/authMiddleware');
const upload = require('../../middleware/uploadMiddleware');

router.get('/feed', authMiddleware, postController.getFeed);
router.get('/user/:userId', postController.getUserPosts);
router.get('/project/:projectId', postController.getProjectPosts);


router.post('/', 
  authMiddleware, 
  (req, res, next) => {
    upload.attachments.array('attachments', 5)(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            message: 'Файл слишком большой. Максимальный размер: 10MB' 
          });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({ 
            message: 'Слишком много файлов. Максимум: 5' 
          });
        }
        return res.status(400).json({ 
          message: 'Ошибка загрузки файлов', 
          error: err.message 
        });
      }
      next();
    });
  }, 
  postController.createPost
);
router.put('/:id', authMiddleware, (req, res, next) => {
    upload.attachments.array('attachments', 5)(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            message: 'Файл слишком большой. Максимальный размер: 10MB' 
          });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({ 
            message: 'Слишком много файлов. Максимум: 5' 
          });
        }
        return res.status(400).json({ 
          message: 'Ошибка загрузки файлов', 
          error: err.message 
        });
      }
      next();
    });
  },  postController.updatePost);
router.delete('/:id', authMiddleware, postController.deletePost);
router.get('/:id', postController.getPost);

// Лента

module.exports = router;