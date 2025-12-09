const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const SECRET_KEY = process.env.JWT_SECRET || "super-secret-key";

class AuthController {
  async register(req, res) {
    try {
      console.log("Register Body:", req.body); // ЛОГ
      const { email, password, fullName } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email и пароль обязательны" });
      }

      const candidate = await prisma.student.findUnique({ where: { email } });
      if (candidate) {
        return res.status(400).json({ message: "Пользователь с таким email уже существует" });
      }

      const hashPassword = await bcrypt.hash(password, 5);
      
      const student = await prisma.student.create({
        data: {
          email,
          password: hashPassword,
          fullName: fullName || "Без имени",
          portfolio: { create: {} } 
        }
      });

      console.log("User created:", student.id); // ЛОГ
      res.json({ message: "Пользователь успешно зарегистрирован", studentId: student.id });
    } catch (e) {
      console.error("Register Error:", e);
      res.status(400).json({ message: "Ошибка регистрации", error: e.message });
    }
  }

  async login(req, res) {
    try {
      console.log("Login attempt body:", req.body); // ЛОГ: Приходят ли данные?

      const { email, password } = req.body;
      
      if (!email || !password) {
        console.log("Login failed: No email or password");
        return res.status(400).json({ message: "Введите email и пароль" });
      }

      const student = await prisma.student.findUnique({ where: { email } });
      
      if (!student) {
        console.log(`Login failed: User ${email} not found. Returning 400 with message: "Пользователь не найден"`);
        return res.status(400).json({ message: "Пользователь не найден" });
      }

      console.log("User found, checking password...");
      const validPassword = await bcrypt.compare(password, student.password); // Используем await
      
      if (!validPassword) {
        console.log("Login failed: Wrong password. Returning 400 with message: \"Введен неверный пароль\"");
        return res.status(400).json({ message: "Введен неверный пароль" });
      }

      const token = jwt.sign(
    { id: student.id }, 
    process.env.JWT_SECRET, 
    { expiresIn: '7d' } // Установите 7 дней или другой срок
);
      
      console.log("Login success:", student.id);
      return res.json({ token, studentId: student.id, fullName: student.fullName });
    } catch (e) {
      console.error("Login Error:", e);
      res.status(400).json({ message: "Ошибка входа", error: e.message });
    }
  }
}

module.exports = new AuthController();