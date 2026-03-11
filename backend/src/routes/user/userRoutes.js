const Router = require('express');
const router = new Router();
const userController = require('../../controllers/user/userController');
const authMiddleware = require('../../middleware/authMiddleware');
const upload = require('../../middleware/uploadMiddleware');

// Профиль - нужна авторизация для проверки подписки
router.get('/profile/:username', authMiddleware, userController.getProfile);

// Остальные роуты...
router.put('/profile', authMiddleware, userController.updateProfile);
router.post('/profile/avatar', authMiddleware, upload.images.single('avatar'), userController.uploadAvatar);
router.post('/experience', authMiddleware, userController.addExperience);
router.put('/experience/:id', authMiddleware, userController.updateExperience);
router.delete('/experience/:id', authMiddleware, userController.deleteExperience);
router.post('/skills', authMiddleware, userController.addSkills);
router.delete('/skills/:skillId', authMiddleware, userController.removeSkill);
router.post('/follow/:userId', authMiddleware, userController.follow);
router.delete('/follow/:userId', authMiddleware, userController.unfollow);
router.get('/followers/:userId', userController.getFollowers);
router.get('/following/:userId', userController.getFollowing);
router.get('/check-follow/:userId', authMiddleware, userController.checkFollow);

module.exports = router;