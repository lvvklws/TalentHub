const Router = require('express');
const router = new Router();
const notificationController = require('../../controllers/notification/notificationController');
const authMiddleware = require('../../middleware/authMiddleware');

router.get('/', authMiddleware, notificationController.getNotifications);
router.put('/:id/read', authMiddleware, notificationController.markAsRead);
router.put('/read-all', authMiddleware, notificationController.markAllAsRead);
router.delete('/:id', authMiddleware, notificationController.deleteNotification);

module.exports = router;