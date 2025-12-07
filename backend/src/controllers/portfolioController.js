const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class PortfolioController {
  
  // --- ОБЩЕЕ ---

  // Получить портфолио (публичное или свое)
  async getPortfolio(req, res) {
    try {
      const { id } = req.params; 
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({ message: "Некорректный ID" });
      }

      const portfolio = await prisma.portfolio.findUnique({
        where: { studentId: parseInt(id) },
        include: {
          projects: { orderBy: { id: 'desc' } },
          certificates: { orderBy: { id: 'desc' } },
          achievements: { orderBy: { date: 'desc' } }
        }
      });
      
      if (!portfolio) return res.status(404).json({ message: "Портфолио не найдено" });
      
      const student = await prisma.student.findUnique({ where: { id: parseInt(id) }});
      
      res.json({ ...portfolio, studentName: student.fullName, email: student.email });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка получения данных" });
    }
  }

  // Обновить общее описание портфолио
  async updatePortfolio(req, res) {
    try {
      const { description, publicLink } = req.body;
      const userId = req.user.id;

      const portfolio = await prisma.portfolio.update({
        where: { studentId: userId },
        data: { description, publicLink }
      });

      res.json(portfolio);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка обновления портфолио" });
    }
  }

  // --- ПРОЕКТЫ (PROJECTS) ---

  async addProject(req, res) {
    try {
      const { title, description, link } = req.body;
      const userId = req.user.id;
      
      const portfolio = await prisma.portfolio.findUnique({ where: { studentId: userId } });

      const project = await prisma.project.create({
        data: {
          title,
          description,
          link,
          // Пока без картинки (или null, если в схеме imageUrl String?)
          imageUrl: null, 
          portfolioId: portfolio.id
        }
      });

      res.json(project);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка добавления проекта" });
    }
  }

  async deleteProject(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Проверка прав
      const project = await prisma.project.findUnique({
        where: { id: parseInt(id) },
        include: { portfolio: true }
      });

      if (!project || project.portfolio.studentId !== userId) {
        return res.status(403).json({ message: "Нет доступа к удалению" });
      }

      // Просто удаляем запись из БД
      await prisma.project.delete({ where: { id: parseInt(id) } });

      res.json({ message: "Проект удален" });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка удаления проекта" });
    }
  }

  // --- СЕРТИФИКАТЫ (CERTIFICATES) ---

  async addCertificate(req, res) {
    try {
      const { title } = req.body;
      const userId = req.user.id;
      const portfolio = await prisma.portfolio.findUnique({ where: { studentId: userId } });

      const cert = await prisma.certificate.create({
        data: {
          title,
          // Заглушка, так как файлы пока отключены, а поле обязательное
          fileUrl: "placeholder_url", 
          portfolioId: portfolio.id
        }
      });
      res.json(cert);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка добавления сертификата" });
    }
  }

  async deleteCertificate(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const cert = await prisma.certificate.findUnique({
        where: { id: parseInt(id) },
        include: { portfolio: true }
      });

      if (!cert || cert.portfolio.studentId !== userId) {
        return res.status(403).json({ message: "Нет доступа" });
      }

      await prisma.certificate.delete({ where: { id: parseInt(id) } });
      res.json({ message: "Сертификат удален" });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка удаления сертификата" });
    }
  }

  // --- ДОСТИЖЕНИЯ (ACHIEVEMENTS) ---

  async addAchievement(req, res) {
    try {
      const { title, date } = req.body;
      const userId = req.user.id;
      const portfolio = await prisma.portfolio.findUnique({ where: { studentId: userId } });

      const achievement = await prisma.achievement.create({
        data: {
          title,
          date: new Date(date),
          portfolioId: portfolio.id
        }
      });
      res.json(achievement);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка добавления достижения" });
    }
  }

  async deleteAchievement(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const achievement = await prisma.achievement.findUnique({
        where: { id: parseInt(id) },
        include: { portfolio: true }
      });

      if (!achievement || achievement.portfolio.studentId !== userId) {
        return res.status(403).json({ message: "Нет доступа" });
      }

      await prisma.achievement.delete({ where: { id: parseInt(id) } });
      res.json({ message: "Достижение удалено" });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка удаления" });
    }
  }
}

module.exports = new PortfolioController();