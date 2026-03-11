const Router = require('express');
const router = new Router();
const skillController = require('../../controllers/skillController');
const authMiddleware = require('../../middleware/authMiddleware');

router.get('/', skillController.getAllSkills);
router.get('/search', skillController.searchSkills);
router.post('/', authMiddleware, skillController.createSkill);

module.exports = router;