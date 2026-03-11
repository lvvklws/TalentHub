const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const path = require('path');
const fs = require('fs');

class ProjectController {
  // Создание проекта
  async createProject(req, res) {
    try {
      const userId = req.user.id;
      const { name, description, githubUrl, websiteUrl, isPublic } = req.body;

      if (!name) {
        return res.status(400).json({ message: 'Название проекта обязательно' });
      }

      // Обработка загруженных файлов
      let iconUrl = null;
      let coverImageUrl = null;

      if (req.files) {
        if (req.files.icon) {
          iconUrl = `/uploads/${req.files.icon[0].filename}`;
        }
        if (req.files.coverImage) {
          coverImageUrl = `/uploads/${req.files.coverImage[0].filename}`;
        }
      }

      const project = await prisma.project.create({
        data: {
          name,
          description,
          githubUrl,
          websiteUrl,
          isPublic: isPublic === 'true' || isPublic === true,
          icon: iconUrl,
          coverImage: coverImageUrl,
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
          }
        }
      });

      // Создаем первый пост о создании проекта
      await prisma.post.create({
        data: {
          content: `🚀 Создан новый проект: **${name}**`,
          type: 'announcement',
          userId,
          projectId: project.id
        }
      });

      res.status(201).json(project);
    } catch (e) {
      console.error('Ошибка создания проекта:', e);
      res.status(500).json({ 
        message: 'Ошибка создания проекта',
        error: e.message 
      });
    }
  }

  // Обновление проекта
  async updateProject(req, res) {
    try {
      const userId = req.user.id;
      const projectId = parseInt(req.params.id);
      const { name, description, githubUrl, websiteUrl, isPublic } = req.body;

      // Проверяем права доступа
      const existingProject = await prisma.project.findFirst({
        where: { id: projectId, userId }
      });

      if (!existingProject) {
        return res.status(403).json({ message: 'Нет доступа к проекту' });
      }

      // Подготавливаем данные для обновления
      const updateData = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (githubUrl !== undefined) updateData.githubUrl = githubUrl;
      if (websiteUrl !== undefined) updateData.websiteUrl = websiteUrl;
      if (isPublic !== undefined) updateData.isPublic = isPublic === 'true' || isPublic === true;

      // Обработка новых файлов
      if (req.files) {
        if (req.files.icon) {
          // Удаляем старую иконку
          if (existingProject.icon) {
            const oldPath = path.join(__dirname, '../../../', existingProject.icon);
            try {
              if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            } catch (err) {
              console.log('Ошибка удаления старой иконки:', err);
            }
          }
          updateData.icon = `/uploads/${req.files.icon[0].filename}`;
        }

        if (req.files.coverImage) {
          // Удаляем старую обложку
          if (existingProject.coverImage) {
            const oldPath = path.join(__dirname, '../../../', existingProject.coverImage);
            try {
              if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            } catch (err) {
              console.log('Ошибка удаления старой обложки:', err);
            }
          }
          updateData.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
        }
      }

      const project = await prisma.project.update({
        where: { id: projectId },
        data: updateData,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          }
        }
      });

      res.json(project);
    } catch (e) {
      console.error('Ошибка обновления проекта:', e);
      res.status(500).json({ 
        message: 'Ошибка обновления проекта',
        error: e.message 
      });
    }
  }

  // Удаление проекта
  async deleteProject(req, res) {
    try {
      const userId = req.user.id;
      const projectId = parseInt(req.params.id);

      // Проверяем права доступа
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
        include: {
          releases: true,
          posts: true
        }
      });

      if (!project) {
        return res.status(403).json({ message: 'Нет доступа к проекту' });
      }

      // Удаляем файлы проекта
      if (project.icon) {
        const iconPath = path.join(__dirname, '../../../', project.icon);
        try {
          if (fs.existsSync(iconPath)) fs.unlinkSync(iconPath);
        } catch (err) {
          console.log('Ошибка удаления иконки:', err);
        }
      }

      if (project.coverImage) {
        const coverPath = path.join(__dirname, '../../../', project.coverImage);
        try {
          if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
        } catch (err) {
          console.log('Ошибка удаления обложки:', err);
        }
      }

      // Удаляем файлы релизов
      for (const release of project.releases) {
        if (release.fileUrl) {
          const filePath = path.join(__dirname, '../../../', release.fileUrl);
          try {
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          } catch (err) {
            console.log('Ошибка удаления файла релиза:', err);
          }
        }
      }

      // Удаляем проект (каскадно удалятся все связанные записи)
      await prisma.project.delete({
        where: { id: projectId }
      });

      res.json({ message: 'Проект успешно удален' });
    } catch (e) {
      console.error('Ошибка удаления проекта:', e);
      res.status(500).json({ 
        message: 'Ошибка удаления проекта',
        error: e.message 
      });
    }
  }

  // Получение проекта по ID
  async getProject(req, res) {
    try {
      const projectId = parseInt(req.params.id);

      const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          },
          releases: {
            orderBy: { createdAt: 'desc' },
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  username: true,
                  avatar: true
                }
              },
              _count: {
                select: { downloads: true }
              }
            }
          },
          posts: {
            orderBy: { createdAt: 'desc' },
            take: 5,
            include: {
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
                  likes: true,
                  comments: true 
                }
              }
            }
          },
          _count: {
            select: {
              releases: true,
              posts: true
            }
          }
        }
      });

      if (!project) {
        return res.status(404).json({ message: 'Проект не найден' });
      }

      // Проверяем доступность проекта
      if (!project.isPublic && (!req.user || req.user.id !== project.userId)) {
        return res.status(403).json({ message: 'Проект закрыт' });
      }

      res.json(project);
    } catch (e) {
      console.error('Ошибка получения проекта:', e);
      res.status(500).json({ 
        message: 'Ошибка получения проекта',
        error: e.message 
      });
    }
  }

  // Получение проектов пользователя
  async getUserProjects(req, res) {
    try {
      const userId = parseInt(req.params.userId);
      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const projects = await prisma.project.findMany({
        where: { 
          userId,
          ...(req.user?.id !== userId ? { isPublic: true } : {})
        },
        include: {
          _count: {
            select: {
              releases: true,
              posts: true
            }
          },
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          }
        },
        orderBy: { updatedAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      const total = await prisma.project.count({
        where: { 
          userId,
          ...(req.user?.id !== userId ? { isPublic: true } : {})
        }
      });

      res.json({
        projects,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения проектов пользователя:', e);
      res.status(500).json({ 
        message: 'Ошибка получения проектов',
        error: e.message 
      });
    }
  }

// Популярные проекты (по количеству релизов/скачиваний)
async getPopularProjects(req, res) {
  try {
    const { limit = 12 } = req.query;

    const projects = await prisma.project.findMany({
      where: { isPublic: true },
      include: {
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
            releases: true,
            posts: true
          }
        }
      },
      orderBy: {
        releases: {
          _count: 'desc'
        }
      },
      take: parseInt(limit)
    });

    res.json(projects);
  } catch (e) {
    console.error('Ошибка получения популярных проектов:', e);
    res.status(500).json({ message: 'Ошибка получения проектов' });
  }
}

// Новые проекты
async getRecentProjects(req, res) {
  try {
    const { limit = 12 } = req.query;

    const projects = await prisma.project.findMany({
      where: { isPublic: true },
      include: {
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
            releases: true,
            posts: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: parseInt(limit)
    });

    res.json(projects);
  } catch (e) {
    console.error('Ошибка получения новых проектов:', e);
    res.status(500).json({ message: 'Ошибка получения проектов' });
  }
}

}

module.exports = new ProjectController();