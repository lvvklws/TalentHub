const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Секретный ключ должен храниться в переменных окружения
const JWT_SECRET = process.env.JWT_SECRET || 'your_default_secret_key'; 

const authMiddleware = async (req, res, next) => {
    // 1. Получаем токен из заголовка Authorization
    // Формат: "Bearer <TOKEN>"
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Нет доступа. Необходима авторизация (Токен отсутствует или неверный формат).' });
    }

    const token = authHeader.split(' ')[1];

    try {
        // 2. Верифицируем токен
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 3. Находим пользователя по ID из токена
        const student = await prisma.student.findUnique({
            where: { id: decoded.id },
            select: { id: true, email: true, fullName: true } // Выбираем только нужные поля
        });

        if (!student) {
            return res.status(401).json({ message: 'Нет доступа. Пользователь не найден.' });
        }

        // 4. Добавляем данные пользователя в объект запроса (req.user)
        // Эти данные будут использоваться в контроллерах, например, для проверки прав.
        req.user = student; 

        next(); // Переходим к следующему обработчику (контроллеру)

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