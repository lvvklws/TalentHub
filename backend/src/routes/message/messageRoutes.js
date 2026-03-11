const Router = require('express');
const router = new Router();
const messageController = require('../../controllers/message/messageController');
const authMiddleware = require('../../middleware/authMiddleware');

router.get('/conversations', authMiddleware, messageController.getConversations);
router.get('/:userId', authMiddleware, messageController.getMessages);
router.post('/:userId', authMiddleware, messageController.sendMessage);
router.delete('/:messageId', authMiddleware, messageController.deleteMessage);

module.exports = router;