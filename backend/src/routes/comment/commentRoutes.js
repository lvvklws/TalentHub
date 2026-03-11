const Router = require('express');
const router = new Router();
const commentController = require('../../controllers/comment/commentController');
const authMiddleware = require('../../middleware/authMiddleware');

router.post('/:postId', authMiddleware, commentController.addComment);
router.put('/:id', authMiddleware, commentController.updateComment);
router.delete('/:id', authMiddleware, commentController.deleteComment);
router.get('/:postId', commentController.getPostComments);

module.exports = router;