const Router = require('express');
const router = new Router();
const likeController = require('../../controllers/like/likeController');
const authMiddleware = require('../../middleware/authMiddleware');

router.post('/post/:postId', authMiddleware, likeController.togglePostLike);
router.post('/comment/:commentId', authMiddleware, likeController.toggleCommentLike);
router.post('/release/:releaseId', authMiddleware, likeController.toggleReleaseLike);

module.exports = router;