const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class LikeController {
  // Лайк/дизлайк поста
  async togglePostLike(req, res) {
    try {
      const userId = req.user.id;
      const postId = parseInt(req.params.postId);

      // Проверяем существование поста
      const post = await prisma.post.findUnique({
        where: { id: postId },
        select: { userId: true }
      });

      if (!post) {
        return res.status(404).json({ message: 'Пост не найден' });
      }

      // Проверяем, есть ли уже лайк
      const existingLike = await prisma.like.findUnique({
        where: {
          userId_postId: {
            userId,
            postId
          }
        }
      });

      if (existingLike) {
        // Удаляем лайк
        await prisma.like.delete({
          where: {
            userId_postId: {
              userId,
              postId
            }
          }
        });

        const count = await prisma.like.count({
          where: { postId }
        });

        res.json({ 
          liked: false,
          likesCount: count
        });
      } else {
        // Создаем лайк
        await prisma.like.create({
          data: {
            userId,
            postId
          }
        });

        // Создаем уведомление для автора поста
        if (post.userId !== userId) {
          await prisma.notification.create({
            data: {
              type: 'like',
              userId: post.userId,
              actorId: userId,
              entityId: postId
            }
          });
        }

        const count = await prisma.like.count({
          where: { postId }
        });

        res.json({ 
          liked: true,
          likesCount: count
        });
      }
    } catch (e) {
      console.error('Ошибка toggle лайка поста:', e);
      res.status(500).json({ 
        message: 'Ошибка обработки лайка',
        error: e.message 
      });
    }
  }

  // Лайк/дизлайк комментария
  async toggleCommentLike(req, res) {
    try {
      const userId = req.user.id;
      const commentId = parseInt(req.params.commentId);

      // Проверяем существование комментария
      const comment = await prisma.comment.findUnique({
        where: { id: commentId },
        select: { userId: true, postId: true }
      });

      if (!comment) {
        return res.status(404).json({ message: 'Комментарий не найден' });
      }

      // Проверяем, есть ли уже лайк
      const existingLike = await prisma.like.findUnique({
        where: {
          userId_commentId: {
            userId,
            commentId
          }
        }
      });

      if (existingLike) {
        // Удаляем лайк
        await prisma.like.delete({
          where: {
            userId_commentId: {
              userId,
              commentId
            }
          }
        });

        const count = await prisma.like.count({
          where: { commentId }
        });

        res.json({ 
          liked: false,
          likesCount: count
        });
      } else {
        // Создаем лайк
        await prisma.like.create({
          data: {
            userId,
            commentId
          }
        });

        // Создаем уведомление для автора комментария
        if (comment.userId !== userId) {
          await prisma.notification.create({
            data: {
              type: 'like',
              userId: comment.userId,
              actorId: userId,
              entityId: comment.postId
            }
          });
        }

        const count = await prisma.like.count({
          where: { commentId }
        });

        res.json({ 
          liked: true,
          likesCount: count
        });
      }
    } catch (e) {
      console.error('Ошибка toggle лайка комментария:', e);
      res.status(500).json({ 
        message: 'Ошибка обработки лайка',
        error: e.message 
      });
    }
  }

  // Лайк/дизлайк релиза
  async toggleReleaseLike(req, res) {
    try {
      const userId = req.user.id;
      const releaseId = parseInt(req.params.releaseId);

      // Проверяем существование релиза
      const release = await prisma.release.findUnique({
        where: { id: releaseId },
        select: { userId: true, projectId: true }
      });

      if (!release) {
        return res.status(404).json({ message: 'Релиз не найден' });
      }

      // Проверяем, есть ли уже лайк
      const existingLike = await prisma.like.findUnique({
        where: {
          userId_releaseId: {
            userId,
            releaseId
          }
        }
      });

      if (existingLike) {
        // Удаляем лайк
        await prisma.like.delete({
          where: {
            userId_releaseId: {
              userId,
              releaseId
            }
          }
        });

        const count = await prisma.like.count({
          where: { releaseId }
        });

        res.json({ 
          liked: false,
          likesCount: count
        });
      } else {
        // Создаем лайк
        await prisma.like.create({
          data: {
            userId,
            releaseId
          }
        });

        // Создаем уведомление для автора релиза
        if (release.userId !== userId) {
          await prisma.notification.create({
            data: {
              type: 'like',
              userId: release.userId,
              actorId: userId,
              entityId: release.projectId
            }
          });
        }

        const count = await prisma.like.count({
          where: { releaseId }
        });

        res.json({ 
          liked: true,
          likesCount: count
        });
      }
    } catch (e) {
      console.error('Ошибка toggle лайка релиза:', e);
      res.status(500).json({ 
        message: 'Ошибка обработки лайка',
        error: e.message 
      });
    }
  }

  // Получение лайков пользователя
  async getUserLikes(req, res) {
    try {
      const userId = parseInt(req.params.userId);

      const likes = await prisma.like.findMany({
        where: { userId },
        include: {
          post: {
            select: {
              id: true,
              content: true,
              user: {
                select: {
                  id: true,
                  fullName: true,
                  username: true
                }
              }
            }
          },
          comment: {
            select: {
              id: true,
              content: true,
              post: {
                select: {
                  id: true,
                  user: {
                    select: {
                      fullName: true,
                      username: true
                    }
                  }
                }
              }
            }
          },
          release: {
            select: {
              id: true,
              version: true,
              title: true,
              project: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      });

      res.json(likes);
    } catch (e) {
      console.error('Ошибка получения лайков пользователя:', e);
      res.status(500).json({ 
        message: 'Ошибка получения лайков',
        error: e.message 
      });
    }
  }
}

module.exports = new LikeController();