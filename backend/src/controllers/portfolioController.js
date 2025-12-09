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
          certificates: { orderBy: { date: 'desc' } }, // Сортировка по дате для Certs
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
      // 🛑 ДОБАВЛЕНЫ: issuer, date, link
      const { title, issuer, date, link } = req.body; 
      const userId = req.user.id;
      const portfolio = await prisma.portfolio.findUnique({ where: { studentId: userId } });

      const cert = await prisma.certificate.create({
        data: {
          title,
          issuer, 
          date: new Date(date), 
          link, 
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
      // 🛑 ДОБАВЛЕНО: description
      const { title, date, description } = req.body; 
      const userId = req.user.id;
      const portfolio = await prisma.portfolio.findUnique({ where: { studentId: userId } });

      const achievement = await prisma.achievement.create({
        data: {
          title,
          description, // 🛑 НОВОЕ ПОЛЕ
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

  async getProjectsFeed(req, res) {
    try {
      // Настройка пагинации (для реальной ленты)
      const pageSize = 10;
      // Извлекается номер страницы из запроса, по умолчанию 1
      const page = parseInt(req.query.page) || 1;
      const skip = (page - 1) * pageSize;

      // Получение проектов с данными о владельце
      const projects = await prisma.project.findMany({
        take: pageSize,
        skip: skip,
        orderBy: { 
          id: 'desc' // Сортировка по последним добавленным
        },
        include: {
          portfolio: {
            select: {
              student: {
                select: { 
                  id: true, 
                  fullName: true // Имя автора проекта
                }
              }
            }
          }
        }
      });
      
      // Форматирование для удобства
      const formattedProjects = projects.map(project => ({
        id: project.id,
        title: project.title,
        description: project.description,
        link: project.link,
        imageUrl: project.imageUrl,
        authorId: project.portfolio.student.id,
        authorName: project.portfolio.student.fullName,
      }));

      res.json(formattedProjects);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Ошибка получения ленты проектов" });
    }
  }
}

module.exports = new PortfolioController();