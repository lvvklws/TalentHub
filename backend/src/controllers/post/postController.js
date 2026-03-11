const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const path = require('path');
const fs = require('fs');

class PostController {
  // Создание поста
  async createPost(req, res) {
    try {
      const userId = req.user.id;
      const { content, type, projectId, releaseId } = req.body;

      if (!content) {
        return res.status(400).json({ message: 'Содержание поста обязательно' });
      }

      // Проверяем права доступа к проекту, если указан
      if (projectId) {
        const project = await prisma.project.findFirst({
          where: { 
            id: parseInt(projectId),
            OR: [
              { userId },
              { isPublic: true }
            ]
          }
        });

        if (!project) {
          return res.status(403).json({ message: 'Нет доступа к проекту' });
        }
      }

      // Обработка загруженных файлов
      let attachments = [];
      if (req.files && req.files.length > 0) {
        attachments = req.files.map(file => ({
          url: `/uploads/${file.filename}`,
          type: file.mimetype.startsWith('image/') ? 'image' : 'file'
        }));
      }

      const post = await prisma.post.create({
        data: {
          content,
          type: type || 'general',
          userId,
          projectId: projectId ? parseInt(projectId) : null,
          releaseId: releaseId ? parseInt(releaseId) : null,
          attachments: {
            create: attachments
          }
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
          },
          release: {
            select: {
              id: true,
              version: true,
              title: true
            }
          },
          attachments: true,
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        }
      });

      res.status(201).json(post);
    } catch (e) {
      console.error('Ошибка создания поста:', e);
      res.status(500).json({ 
        message: 'Ошибка создания поста',
        error: e.message 
      });
    }
  }

  // Обновление поста
  async updatePost(req, res) {
    try {
      const userId = req.user.id;
      const postId = parseInt(req.params.id);
      const { content } = req.body;

      // Проверяем права доступа
      const existingPost = await prisma.post.findFirst({
        where: { id: postId, userId }
      });

      if (!existingPost) {
        return res.status(403).json({ message: 'Нет доступа к посту' });
      }

      const post = await prisma.post.update({
        where: { id: postId },
        data: { content },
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
          },
          attachments: true,
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        }
      });

      res.json(post);
    } catch (e) {
      console.error('Ошибка обновления поста:', e);
      res.status(500).json({ 
        message: 'Ошибка обновления поста',
        error: e.message 
      });
    }
  }

  // Удаление поста
  async deletePost(req, res) {
    try {
      const userId = req.user.id;
      const postId = parseInt(req.params.id);

      // Проверяем права доступа
      const post = await prisma.post.findFirst({
        where: { 
          id: postId,
          OR: [
            { userId },
            { project: { userId } }
          ]
        },
        include: {
          attachments: true
        }
      });

      if (!post) {
        return res.status(403).json({ message: 'Нет доступа к посту' });
      }

      // Удаляем файлы вложений
      for (const attachment of post.attachments) {
        const filePath = path.join(__dirname, '../../../', attachment.url);
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (err) {
          console.log('Ошибка удаления файла вложения:', err);
        }
      }

      // Удаляем пост (каскадно удалятся комментарии и лайки)
      await prisma.post.delete({
        where: { id: postId }
      });

      res.json({ message: 'Пост успешно удален' });
    } catch (e) {
      console.error('Ошибка удаления поста:', e);
      res.status(500).json({ 
        message: 'Ошибка удаления поста',
        error: e.message 
      });
    }
  }

  // Получение поста по ID
    async getPost(req, res) {
    try {
      const postId = parseInt(req.params.id);
      
      // Проверяем, что ID валидный
      if (isNaN(postId)) {
        return res.status(400).json({ message: 'Некорректный ID поста' });
      }

      const post = await prisma.post.findUnique({
        where: { 
          id: postId  // ← Здесь был пропущен id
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
          },
          release: {
            select: {
              id: true,
              version: true,
              title: true
            }
          },
          attachments: true,
          comments: {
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
              likes: {
                select: { userId: true }
              },
              _count: {
                select: { likes: true }
              }
            }
          },
          likes: {
            select: { userId: true }
          },
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        }
      });

      if (!post) {
        return res.status(404).json({ message: 'Пост не найден' });
      }

      // Добавляем информацию о лайках текущего пользователя
      if (req.user) {
        post.likedByCurrentUser = post.likes.some(like => like.userId === req.user.id);
        post.comments = post.comments.map(comment => ({
          ...comment,
          likedByCurrentUser: comment.likes.some(like => like.userId === req.user.id)
        }));
      }

      // Убираем массив likes из ответа (чтобы не дублировать)
      delete post.likes;

      res.json(post);
    } catch (e) {
      console.error('Ошибка получения поста:', e);
      res.status(500).json({ 
        message: 'Ошибка получения поста',
        error: e.message 
      });
    }
  }

  // Лента постов - ИСПРАВЛЕНО
  async getFeed(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      // Получаем подписки пользователя
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true }
      });

      const followingIds = following.map(f => f.followingId);
      // Добавляем самого пользователя
      followingIds.push(userId);

      // Получаем посты от подписок
      const posts = await prisma.post.findMany({
        where: {
          userId: { in: followingIds }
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
          },
          release: {
            select: {
              id: true,
              version: true,
              title: true,
              downloadCount: true
            }
          },
          attachments: true,
          likes: {
            select: { userId: true }
          },
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      // Добавляем информацию о лайках текущего пользователя
      const postsWithLikes = posts.map(post => ({
        ...post,
        likedByCurrentUser: post.likes.some(like => like.userId === userId),
        likesCount: post._count.likes,
        commentsCount: post._count.comments,
        likes: undefined, // Убираем массив likes
        _count: undefined // Убираем _count
      }));

      const total = await prisma.post.count({
        where: {
          userId: { in: followingIds }
        }
      });

      res.json({
        posts: postsWithLikes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения ленты:', e);
      res.status(500).json({ 
        message: 'Ошибка получения ленты',
        error: e.message 
      });
    }
  }

  // Посты пользователя - ИСПРАВЛЕНО
  async getUserPosts(req, res) {
    try {
      const targetUserId = parseInt(req.params.userId);
      
      if (isNaN(targetUserId)) {
        return res.status(400).json({ message: 'Некорректный ID пользователя' });
      }

      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const posts = await prisma.post.findMany({
        where: { 
          userId: targetUserId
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
          },
          attachments: true,
          likes: {
            select: { userId: true }
          },
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      // Добавляем информацию о лайках текущего пользователя
      if (req.user) {
        posts.forEach(post => {
          post.likedByCurrentUser = post.likes.some(like => like.userId === req.user.id);
        });
      }

      const total = await prisma.post.count({
        where: { userId: targetUserId }
      });

      res.json({
        posts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения постов пользователя:', e);
      res.status(500).json({ 
        message: 'Ошибка получения постов',
        error: e.message 
      });
    }
  }

  // Посты проекта - ИСПРАВЛЕНО
  async getProjectPosts(req, res) {
    try {
      const projectId = parseInt(req.params.projectId);
      
      if (isNaN(projectId)) {
        return res.status(400).json({ message: 'Некорректный ID проекта' });
      }

      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const posts = await prisma.post.findMany({
        where: { projectId },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          },
          release: {
            select: {
              id: true,
              version: true,
              title: true
            }
          },
          attachments: true,
          likes: {
            select: { userId: true }
          },
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      // Добавляем информацию о лайках текущего пользователя
      if (req.user) {
        posts.forEach(post => {
          post.likedByCurrentUser = post.likes.some(like => like.userId === req.user.id);
        });
      }

      const total = await prisma.post.count({
        where: { projectId }
      });

      res.json({
        posts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения постов проекта:', e);
      res.status(500).json({ 
        message: 'Ошибка получения постов',
        error: e.message 
      });
    }
  }
}

module.exports = new PostController();