const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class CommentController {
  // Добавление комментария
  async addComment(req, res) {
    try {
      const userId = req.user.id;
      const postId = parseInt(req.params.postId);
      const { content, parentId } = req.body;

      if (!content) {
        return res.status(400).json({ message: 'Содержание комментария обязательно' });
      }

      // Проверяем существование поста
      const post = await prisma.post.findUnique({
        where: { id: postId }
      });

      if (!post) {
        return res.status(404).json({ message: 'Пост не найден' });
      }

      // Если это ответ на комментарий, проверяем существование родительского комментария
      if (parentId) {
        const parentComment = await prisma.comment.findFirst({
          where: { 
            id: parseInt(parentId),
            postId 
          }
        });

        if (!parentComment) {
          return res.status(404).json({ message: 'Родительский комментарий не найден' });
        }
      }

      const comment = await prisma.comment.create({
        data: {
          content,
          userId,
          postId,
          parentId: parentId ? parseInt(parentId) : null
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
          likes: {
            select: { userId: true }
          },
          _count: {
            select: { likes: true }
          }
        }
      });

      // Добавляем информацию о лайках текущего пользователя
      comment.likedByCurrentUser = false;

      // Создаем уведомление для автора поста (если это не сам автор)
      if (post.userId !== userId) {
        await prisma.notification.create({
          data: {
            type: 'comment',
            userId: post.userId,
            actorId: userId,
            entityId: postId
          }
        });
      }

      res.status(201).json(comment);
    } catch (e) {
      console.error('Ошибка добавления комментария:', e);
      res.status(500).json({ 
        message: 'Ошибка добавления комментария',
        error: e.message 
      });
    }
  }

  // Обновление комментария
  async updateComment(req, res) {
    try {
      const userId = req.user.id;
      const commentId = parseInt(req.params.id);
      const { content } = req.body;

      if (!content) {
        return res.status(400).json({ message: 'Содержание комментария обязательно' });
      }

      // Проверяем права доступа
      const existingComment = await prisma.comment.findFirst({
        where: { id: commentId, userId }
      });

      if (!existingComment) {
        return res.status(403).json({ message: 'Нет доступа к комментарию' });
      }

      const comment = await prisma.comment.update({
        where: { id: commentId },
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
          likes: {
            select: { userId: true }
          },
          _count: {
            select: { likes: true }
          }
        }
      });

      comment.likedByCurrentUser = comment.likes.some(like => like.userId === userId);

      res.json(comment);
    } catch (e) {
      console.error('Ошибка обновления комментария:', e);
      res.status(500).json({ 
        message: 'Ошибка обновления комментария',
        error: e.message 
      });
    }
  }

  // Удаление комментария
  async deleteComment(req, res) {
    try {
      const userId = req.user.id;
      const commentId = parseInt(req.params.id);

      // Проверяем права доступа (автор комментария или автор поста)
      const comment = await prisma.comment.findFirst({
        where: { 
          id: commentId,
          OR: [
            { userId },
            { post: { userId } }
          ]
        }
      });

      if (!comment) {
        return res.status(403).json({ message: 'Нет доступа к комментарию' });
      }

      await prisma.comment.delete({
        where: { id: commentId }
      });

      res.json({ message: 'Комментарий успешно удален' });
    } catch (e) {
      console.error('Ошибка удаления комментария:', e);
      res.status(500).json({ 
        message: 'Ошибка удаления комментария',
        error: e.message 
      });
    }
  }

  // Получение комментариев к посту
  async getPostComments(req, res) {
    try {
      const postId = parseInt(req.params.postId);
      const { page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      const comments = await prisma.comment.findMany({
        where: { 
          postId,
          parentId: null // Только корневые комментарии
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
          likes: {
            select: { userId: true }
          },
          replies: {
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
            },
            orderBy: { createdAt: 'asc' }
          },
          _count: {
            select: { 
              likes: true,
              replies: true 
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      // Добавляем информацию о лайках текущего пользователя
      if (req.user) {
        comments.forEach(comment => {
          comment.likedByCurrentUser = comment.likes.some(like => like.userId === req.user.id);
          comment.replies.forEach(reply => {
            reply.likedByCurrentUser = reply.likes.some(like => like.userId === req.user.id);
          });
        });
      }

      const total = await prisma.comment.count({
        where: { 
          postId,
          parentId: null 
        }
      });

      res.json({
        comments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения комментариев:', e);
      res.status(500).json({ 
        message: 'Ошибка получения комментариев',
        error: e.message 
      });
    }
  }
}

module.exports = new CommentController();