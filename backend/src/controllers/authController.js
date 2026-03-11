const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const SECRET_KEY = process.env.JWT_SECRET || "super-secret-key";

class AuthController {
  async register(req, res) {
    try {
      console.log("Register Body:", req.body);
      
      // Добавь username в тело запроса
      const { email, password, fullName, username } = req.body;
      
      if (!email || !password || !username) {
        return res.status(400).json({ 
          message: "Email, пароль и username обязательны" 
        });
      }

      // Проверка на существующий email
      const existingEmail = await prisma.user.findUnique({ 
        where: { email } 
      });
      if (existingEmail) {
        return res.status(400).json({ 
          message: "Пользователь с таким email уже существует" 
        });
      }

      // Проверка на существующий username
      const existingUsername = await prisma.user.findUnique({ 
        where: { username } 
      });
      if (existingUsername) {
        return res.status(400).json({ 
          message: "Пользователь с таким username уже существует" 
        });
      }

      const hashPassword = await bcrypt.hash(password, 5);
      
      const user = await prisma.user.create({
        data: {
          email,
          password: hashPassword,
          fullName: fullName || "Без имени",
          username: username,
          profile: { create: {} } // Создаем пустой профиль
        }
      });

      console.log("User created:", user.id);
      res.json({ 
        message: "Пользователь успешно зарегистрирован", 
        userId: user.id 
      });
    } catch (e) {
      console.error("Register Error:", e);
      res.status(500).json({ 
        message: "Ошибка регистрации", 
        error: e.message 
      });
    }
  }

async login(req, res) {
  try {
    console.log("Login attempt body:", req.body);

    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        message: "Введите email и пароль" 
      });
    }

    const user = await prisma.user.findUnique({ 
      where: { email } 
    });
    
    if (!user) {
      return res.status(400).json({ 
        message: "Пользователь не найден" 
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(400).json({ 
        message: "Введен неверный пароль" 
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email }, 
      process.env.JWT_SECRET || SECRET_KEY, 
      { expiresIn: '7d' }
    );
    
    // Проверяем, не заблокирован ли пользователь
if (user.isBlocked) {
  const blockInfo = {
    message: 'Ваш аккаунт заблокирован',
    reason: user.blockReason,
    blockedUntil: user.blockedUntil
  };
  
  return res.status(403).json(blockInfo);
}

    
    // ВОЗВРАЩАЕМ ВСЕ ДАННЫЕ, ВКЛЮЧАЯ РОЛЬ
    return res.json({ 
      token, 
      userId: user.id, 
      fullName: user.fullName,
      username: user.username,
      avatar: user.avatar,
      role: user.role // ← ЭТО КЛЮЧЕВОЕ ПОЛЕ
    });
  } catch (e) {
    console.error("Login Error:", e);
    res.status(500).json({ 
      message: "Ошибка входа", 
      error: e.message 
    });
  }
}
}

module.exports = new AuthController();