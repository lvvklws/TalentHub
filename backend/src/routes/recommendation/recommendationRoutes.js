const Router = require('express');
const router = new Router();
const recommendationController = require('../../controllers/recommendation/recommendationController');
const authMiddleware = require('../../middleware/authMiddleware');

// Рекомендации пользователей
router.get('/users', authMiddleware, recommendationController.getRecommendedUsers);

// Рекомендации проектов
router.get('/projects', recommendationController.getRecommendedProjects);

// Тренды (популярное)
router.get('/trending', recommendationController.getTrendingPosts);

// Активность друзей
router.get('/activity', authMiddleware, recommendationController.getFriendActivity);



module.exports = router;