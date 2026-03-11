const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'your_default_secret_key'; 

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Нет доступа. Необходима авторизация.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { 
        id: true, 
        email: true, 
        fullName: true,
        username: true,
        avatar: true,
        role: true,
        isBlocked: true
      }
    });

    if (!user) {
      return res.status(401).json({ message: 'Нет доступа. Пользователь не найден.' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ message: 'Ваш аккаунт заблокирован' });
    }

    req.user = user;
    console.log('Auth user:', user.id); // Добавь логирование
    next();
  } catch (e) {
    if (e.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Срок действия токена истек.' });
    }
    if (e.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Неверный токен.' });
    }
    console.error("Ошибка аутентификации:", e);
    res.status(500).json({ message: 'Ошибка сервера при аутентификации.' });
  }
};

module.exports = authMiddleware;