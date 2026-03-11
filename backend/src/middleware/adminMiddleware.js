const adminMiddleware = (requiredRole = 'moderator') => {
  return (req, res, next) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({ message: 'Не авторизован' });
      }

      const roles = {
        user: 0,
        moderator: 1,
        admin: 2
      };

      if (roles[user.role] < roles[requiredRole]) {
        return res.status(403).json({ 
          message: 'Недостаточно прав доступа' 
        });
      }

      next();
    } catch (e) {
      res.status(500).json({ message: 'Ошибка проверки прав' });
    }
  };
};

module.exports = adminMiddleware;