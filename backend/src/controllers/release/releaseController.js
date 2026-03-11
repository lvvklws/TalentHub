const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const path = require('path');
const fs = require('fs');

class ReleaseController {
  // Создание релиза
  async createRelease(req, res) {
    try {
      const userId = req.user.id;
      const projectId = parseInt(req.params.projectId);
      const { version, title, description } = req.body;

      // Проверяем обязательные поля
      if (!version || !title) {
        return res.status(400).json({ 
          message: 'Версия и название релиза обязательны' 
        });
      }

      // Проверяем права доступа к проекту
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId }
      });

      if (!project) {
        return res.status(403).json({ 
          message: 'Нет доступа к проекту' 
        });
      }

      // Проверяем загружен ли файл
      if (!req.file) {
        return res.status(400).json({ 
          message: 'Файл релиза обязателен' 
        });
      }

      const fileUrl = `/uploads/${req.file.filename}`;
      const fileSize = req.file.size;

      const release = await prisma.release.create({
        data: {
          version,
          title,
          description,
          fileUrl,
          fileSize,
          projectId,
          userId
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          },
          project: {
            select: {
              id: true,
              name: true,
              icon: true
            }
          }
        }
      });

      // Создаем пост о новом релизе
      await prisma.post.create({
        data: {
          content: `📦 Вышел новый релиз **${project.name}** ${version}\n\n${title}`,
          type: 'announcement',
          userId,
          projectId,
          releaseId: release.id
        }
      });

      res.status(201).json(release);
    } catch (e) {
      console.error('Ошибка создания релиза:', e);
      res.status(500).json({ 
        message: 'Ошибка создания релиза',
        error: e.message 
      });
    }
  }

  // Получение релизов проекта
  async getProjectReleases(req, res) {
    try {
      const projectId = parseInt(req.params.projectId);
      const { page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      const releases = await prisma.release.findMany({
        where: { projectId },
        include: {
            project: {
                select:{
                id: true}
            },
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          },
          _count: {
            select: { 
              downloads: true,
              likes: true 
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      const total = await prisma.release.count({
        where: { projectId }
      });

      // Добавляем информацию скачал ли текущий пользователь
      if (req.user) {
        for (let release of releases) {
          const download = await prisma.download.findUnique({
            where: {
              userId_releaseId: {
                userId: req.user.id,
                releaseId: release.id
              }
            }
          });
          release.downloadedByCurrentUser = !!download;
        }
      }

      res.json({
        releases,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения релизов:', e);
      res.status(500).json({ 
        message: 'Ошибка получения релизов',
        error: e.message 
      });
    }
  }

  // Скачивание релиза
  async downloadRelease(req, res) {
    try {
      const userId = req.user.id;
      const releaseId = parseInt(req.params.releaseId);

      const release = await prisma.release.findUnique({
        where: { id: releaseId },
        include: {
          project: true
        }
      });

      if (!release) {
        return res.status(404).json({ message: 'Релиз не найден' });
      }

      // Проверяем доступность проекта
      if (!release.project.isPublic && release.project.userId !== userId) {
        return res.status(403).json({ message: 'Проект закрыт' });
      }

      // Создаем запись о скачивании
      try {
        await prisma.download.create({
          data: {
            userId,
            releaseId
          }
        });

        // Увеличиваем счетчик скачиваний
        await prisma.release.update({
          where: { id: releaseId },
          data: { downloadCount: { increment: 1 } }
        });
      } catch (e) {
        // Если уже скачивал, просто продолжаем
        if (e.code !== 'P2002') {
          console.error('Ошибка при создании записи скачивания:', e);
        }
      }

      // Отправляем файл
      const filePath = path.join(__dirname, '../../../', release.fileUrl);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'Файл не найден' });
      }

      res.download(filePath, `${release.project.name}-${release.version}.zip`);
    } catch (e) {
      console.error('Ошибка скачивания релиза:', e);
      res.status(500).json({ 
        message: 'Ошибка скачивания релиза',
        error: e.message 
      });
    }
  }

  // Удаление релиза
async deleteRelease(req, res) {
  try {
    const userId = req.user.id;
    const releaseId = parseInt(req.params.releaseId);

    // Проверяем права доступа
    const release = await prisma.release.findFirst({
      where: { 
        id: releaseId,
        OR: [
          { userId },
          { project: { userId } }
        ]
      },
      include: {
        project: {
          select: { name: true }
        }
      }
    });

    if (!release) {
      return res.status(403).json({ message: 'Нет доступа к релизу' });
    }

    // Удаляем файл
    const filePath = path.join(__dirname, '../../../', release.fileUrl);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('Файл релиза удален:', filePath);
      }
    } catch (err) {
      console.log('Ошибка при удалении файла релиза:', err);
    }

    // Удаляем все связанные записи в правильном порядке
    await prisma.$transaction([
      // 1. Удаляем лайки этого релиза
      prisma.like.deleteMany({
        where: { releaseId }
      }),
      
      // 2. Удаляем записи о скачиваниях
      prisma.download.deleteMany({
        where: { releaseId }
      }),
      
      // 3. Обновляем посты, убирая ссылку на релиз
      prisma.post.updateMany({
        where: { releaseId },
        data: { releaseId: null }
      }),
      
      // 4. Теперь можно удалить сам релиз
      prisma.release.delete({
        where: { id: releaseId }
      })
    ]);

    res.json({ 
      message: 'Релиз успешно удален',
      projectName: release.project.name,
      version: release.version
    });
  } catch (e) {
    console.error('Ошибка удаления релиза:', e);
    res.status(500).json({ 
      message: 'Ошибка удаления релиза',
      error: e.message 
    });
  }
}
}

module.exports = new ReleaseController();