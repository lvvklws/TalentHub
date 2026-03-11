const Router = require('express');
const router = new Router();
const adminController = require('../../controllers/admin/adminController');
const authMiddleware = require('../../middleware/authMiddleware');
const adminMiddleware = require('../../middleware/adminMiddleware');

// 🔓 Публичный роут для создания жалоб (доступен всем авторизованным пользователям)
router.post('/reports', authMiddleware, adminController.createReport);

// 🔒 Все остальные роуты требуют прав модератора/админа
router.use(authMiddleware);
router.use(adminMiddleware('moderator'));

// Управление пользователями
router.get('/users', adminController.getUsers);
router.post('/users/:userId/block', adminController.blockUser);
router.post('/users/:userId/unblock', adminController.unblockUser);
router.put('/users/:userId/role', adminMiddleware('admin'), adminController.changeUserRole);

// Управление жалобами (только для модераторов)
router.get('/reports', adminController.getReports);
router.put('/reports/:reportId/process', adminController.processReport);

// Модерация контента
router.delete('/posts/:postId', adminController.deletePost);

// Статистика и логи
router.get('/statistics', adminController.getStatistics);
router.get('/logs', adminMiddleware('admin'), adminController.getModerationLogs);

module.exports = router;