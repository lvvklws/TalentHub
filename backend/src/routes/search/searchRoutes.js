const Router = require('express');
const router = new Router();
const searchController = require('../../controllers/search/searchController');
const authMiddleware = require('../../middleware/authMiddleware');

// Глобальный поиск (может быть без авторизации)
router.get('/', searchController.globalSearch);

// Поиск пользователей для упоминаний (требует авторизации)
router.get('/users', authMiddleware, searchController.searchUsers);

// Поиск проектов пользователя (требует авторизации)
router.get('/projects', authMiddleware, searchController.searchProjects);

module.exports = router;