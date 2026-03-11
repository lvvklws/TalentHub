const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class SkillController {
  // Получение всех навыков
  async getAllSkills(req, res) {
    try {
      const skills = await prisma.skill.findMany({
        orderBy: { name: 'asc' }
      });
      res.json(skills);
    } catch (e) {
      console.error('Ошибка получения навыков:', e);
      res.status(500).json({ 
        message: 'Ошибка получения навыков',
        error: e.message 
      });
    }
  }

  // Поиск навыков
  async searchSkills(req, res) {
    try {
      const { q } = req.query;
      
      if (!q || q.length < 1) {
        return res.json([]);
      }

      const skills = await prisma.skill.findMany({
        where: {
          name: {
            contains: q,
            mode: 'insensitive'
          }
        },
        orderBy: { name: 'asc' },
        take: 10
      });

      res.json(skills);
    } catch (e) {
      console.error('Ошибка поиска навыков:', e);
      res.status(500).json({ 
        message: 'Ошибка поиска навыков',
        error: e.message 
      });
    }
  }

  // Создание нового навыка (для админов)
  async createSkill(req, res) {
    try {
      const { name, category } = req.body;

      if (!name) {
        return res.status(400).json({ message: 'Название навыка обязательно' });
      }

      // Проверяем, не существует ли уже такой навык
      const existing = await prisma.skill.findUnique({
        where: { name }
      });

      if (existing) {
        return res.status(400).json({ message: 'Навык уже существует' });
      }

      const skill = await prisma.skill.create({
        data: { name, category }
      });

      res.status(201).json(skill);
    } catch (e) {
      console.error('Ошибка создания навыка:', e);
      res.status(500).json({ 
        message: 'Ошибка создания навыка',
        error: e.message 
      });
    }
  }
}

module.exports = new SkillController();