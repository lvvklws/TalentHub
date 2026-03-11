const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class RecommendationController {
  // Рекомендации пользователей для подписки
  async getRecommendedUsers(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 10 } = req.query;

      // Получаем текущего пользователя с его навыками и подписками
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          following: {
            select: { followingId: true }
          },
          skills: {
            include: { skill: true }
          }
        }
      });

      const followingIds = user.following.map(f => f.followingId);
      followingIds.push(userId); // Исключаем себя

      const userSkillIds = user.skills.map(us => us.skillId);

      // Находим пользователей с похожими навыками
      let recommendedUsers = [];

      if (userSkillIds.length > 0) {
        // Пользователи с такими же навыками
        recommendedUsers = await prisma.user.findMany({
          where: {
            id: { notIn: followingIds },
            skills: {
              some: {
                skillId: { in: userSkillIds }
              }
            }
          },
          include: {
            _count: {
              select: {
                followers: true,
                projects: true
              }
            },
            skills: {
              include: {
                skill: true
              },
              take: 3
            }
          },
          orderBy: {
            followers: {
              _count: 'desc'
            }
          },
          take: parseInt(limit)
        });
      }

      // Если недостаточно рекомендаций по навыкам, добавляем популярных пользователей
      if (recommendedUsers.length < parseInt(limit)) {
        const remaining = parseInt(limit) - recommendedUsers.length;
        const existingIds = recommendedUsers.map(u => u.id);
        existingIds.push(...followingIds);

        const popularUsers = await prisma.user.findMany({
          where: {
            id: { notIn: existingIds }
          },
          include: {
            _count: {
              select: {
                followers: true,
                projects: true
              }
            },
            skills: {
              include: {
                skill: true
              },
              take: 3
            }
          },
          orderBy: {
            followers: {
              _count: 'desc'
            }
          },
          take: remaining
        });

        recommendedUsers = [...recommendedUsers, ...popularUsers];
      }

      // Добавляем информацию о подписке
      recommendedUsers.forEach(user => {
        user.isFollowing = false;
        user.skillNames = user.skills.map(us => us.skill.name);
        delete user.skills;
      });

      res.json(recommendedUsers);
    } catch (e) {
      console.error('Ошибка получения рекомендаций пользователей:', e);
      res.status(500).json({ 
        message: 'Ошибка получения рекомендаций',
        error: e.message 
      });
    }
  }

  // Рекомендации проектов
  async getRecommendedProjects(req, res) {
    try {
      const userId = req.user?.id;
      const { limit = 10 } = req.query;

      let recommendedProjects = [];

      if (userId) {
        // Получаем навыки пользователя
        const userSkills = await prisma.userSkill.findMany({
          where: { userId },
          select: { skillId: true }
        });

        const userSkillIds = userSkills.map(us => us.skillId);

        if (userSkillIds.length > 0) {
          // Ищем проекты, связанные с навыками пользователя
          // (предполагаем, что у проектов будут теги/навыки)
          // Пока просто популярные проекты
        }
      }

      // Популярные проекты (много релизов, обновлений)
      recommendedProjects = await prisma.project.findMany({
        where: {
          isPublic: true,
          ...(userId ? { userId: { not: userId } } : {})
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
          _count: {
            select: {
              releases: true,
              posts: true
            }
          }
        },
        orderBy: [
          { releases: { _count: 'desc' } },
          { updatedAt: 'desc' }
        ],
        take: parseInt(limit)
      });

      res.json(recommendedProjects);
    } catch (e) {
      console.error('Ошибка получения рекомендаций проектов:', e);
      res.status(500).json({ 
        message: 'Ошибка получения рекомендаций проектов',
        error: e.message 
      });
    }
  }

  // Тренды (популярные посты за последние 7 дней)
  async getTrendingPosts(req, res) {
    try {
      const userId = req.user?.id;
      const { limit = 10 } = req.query;

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const trendingPosts = await prisma.post.findMany({
        where: {
          createdAt: { gte: sevenDaysAgo }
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
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        },
        orderBy: [
          { likes: { _count: 'desc' } },
          { comments: { _count: 'desc' } }
        ],
        take: parseInt(limit)
      });

      // Добавляем информацию о лайках текущего пользователя
      if (userId) {
        for (let post of trendingPosts) {
          const like = await prisma.like.findUnique({
            where: {
              userId_postId: {
                userId,
                postId: post.id
              }
            }
          });
          post.likedByCurrentUser = !!like;
        }
      }

      res.json(trendingPosts);
    } catch (e) {
      console.error('Ошибка получения трендов:', e);
      res.status(500).json({ 
        message: 'Ошибка получения трендов',
        error: e.message 
      });
    }
  }

  // Активность друзей (кто что лайкнул/закомментил)
  // Активность друзей (кто что лайкнул/закомментил)
async getFriendActivity(req, res) {
  try {
    const userId = req.user.id;
    const { limit = 20 } = req.query;

    // Получаем подписки пользователя
    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true }
    });

    const followingIds = following.map(f => f.followingId);

    if (followingIds.length === 0) {
      return res.json([]); // Нет подписок - нет активности
    }

    // Получаем последние лайки друзей
    const likes = await prisma.like.findMany({
      where: {
        userId: { in: followingIds },
        postId: { not: null }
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
        post: {
          select: {
            id: true,
            content: true,
            user: {
              select: {
                username: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit) / 2
    });

    // Получаем последние комментарии друзей
    const comments = await prisma.comment.findMany({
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
        post: {
          select: {
            id: true,
            content: true,
            user: {
              select: {
                username: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit) / 2
    });

    // Объединяем и сортируем
    const activities = [
      ...likes.map(like => ({
        type: 'like',
        user: like.user,
        target: {
          id: like.post.id,
          content: like.post.content.substring(0, 100),
          author: like.post.user.username
        },
        createdAt: like.createdAt
      })),
      ...comments.map(comment => ({
        type: 'comment',
        user: comment.user,
        target: {
          id: comment.post.id,
          content: comment.post.content.substring(0, 100),
          author: comment.post.user.username
        },
        content: comment.content.substring(0, 100),
        createdAt: comment.createdAt
      }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
     .slice(0, parseInt(limit));

    res.json(activities);
  } catch (e) {
    console.error('Ошибка получения активности друзей:', e);
    res.status(500).json({ 
      message: 'Ошибка получения активности',
      error: e.message 
    });
  }
}



}

module.exports = new RecommendationController();