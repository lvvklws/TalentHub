const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class SearchController {
  // Глобальный поиск
  async globalSearch(req, res) {
    try {
      const { q, type, page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      if (!q || q.length < 2) {
        return res.status(400).json({ 
          message: 'Поисковый запрос должен содержать минимум 2 символа' 
        });
      }

      const searchQuery = q.trim();
      const results = {};

      // Поиск пользователей
      if (!type || type === 'users' || type === 'all') {
        const users = await prisma.user.findMany({
          where: {
            OR: [
              { fullName: { contains: searchQuery, mode: 'insensitive' } },
              { username: { contains: searchQuery, mode: 'insensitive' } },
              { bio: { contains: searchQuery, mode: 'insensitive' } },
              { location: { contains: searchQuery, mode: 'insensitive' } }
            ]
          },
          select: {
            id: true,
            fullName: true,
            username: true,
            avatar: true,
            bio: true,
            location: true,
            _count: {
              select: {
                followers: true,
                projects: true
              }
            }
          },
          take: type === 'users' ? parseInt(limit) : 5,
          skip: type === 'users' ? skip : 0
        });

        // Добавляем информацию о подписке текущего пользователя
        if (req.user) {
          for (let user of users) {
            const follow = await prisma.follow.findUnique({
              where: {
                followerId_followingId: {
                  followerId: req.user.id,
                  followingId: user.id
                }
              }
            });
            user.isFollowing = !!follow;
          }
        }

        results.users = users;
        if (type === 'users') {
          results.total = await prisma.user.count({
            where: {
              OR: [
                { fullName: { contains: searchQuery, mode: 'insensitive' } },
                { username: { contains: searchQuery, mode: 'insensitive' } }
              ]
            }
          });
        }
      }

      // Поиск проектов
      if (!type || type === 'projects' || type === 'all') {
        const projects = await prisma.project.findMany({
          where: {
            isPublic: true,
            OR: [
              { name: { contains: searchQuery, mode: 'insensitive' } },
              { description: { contains: searchQuery, mode: 'insensitive' } }
            ]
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
          orderBy: { updatedAt: 'desc' },
          take: type === 'projects' ? parseInt(limit) : 5,
          skip: type === 'projects' ? skip : 0
        });

        results.projects = projects;
        if (type === 'projects') {
          results.total = await prisma.project.count({
            where: {
              isPublic: true,
              name: { contains: searchQuery, mode: 'insensitive' }
            }
          });
        }
      }

      // Поиск постов
      if (!type || type === 'posts' || type === 'all') {
        const posts = await prisma.post.findMany({
          where: {
            content: { contains: searchQuery, mode: 'insensitive' }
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
          orderBy: { createdAt: 'desc' },
          take: type === 'posts' ? parseInt(limit) : 5,
          skip: type === 'posts' ? skip : 0
        });

        // Добавляем информацию о лайках текущего пользователя
        if (req.user) {
          for (let post of posts) {
            const like = await prisma.like.findUnique({
              where: {
                userId_postId: {
                  userId: req.user.id,
                  postId: post.id
                }
              }
            });
            post.likedByCurrentUser = !!like;
          }
        }

        results.posts = posts;
        if (type === 'posts') {
          results.total = await prisma.post.count({
            where: {
              content: { contains: searchQuery, mode: 'insensitive' }
            }
          });
        }
      }

      // Поиск релизов
      if (!type || type === 'releases' || type === 'all') {
        const releases = await prisma.release.findMany({
          where: {
            OR: [
              { version: { contains: searchQuery, mode: 'insensitive' } },
              { title: { contains: searchQuery, mode: 'insensitive' } },
              { description: { contains: searchQuery, mode: 'insensitive' } }
            ],
            project: {
              isPublic: true
            }
          },
          include: {
            project: {
              select: {
                id: true,
                name: true,
                icon: true,
                user: {
                  select: {
                    id: true,
                    username: true
                  }
                }
              }
            },
            user: {
              select: {
                id: true,
                fullName: true,
                username: true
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
          take: type === 'releases' ? parseInt(limit) : 5,
          skip: type === 'releases' ? skip : 0
        });

        results.releases = releases;
        if (type === 'releases') {
          results.total = await prisma.release.count({
            where: {
              version: { contains: searchQuery, mode: 'insensitive' }
            }
          });
        }
      }

      // Добавляем информацию о пагинации
      if (type && type !== 'all') {
        results.pagination = {
          page: parseInt(page),
          limit: parseInt(limit),
          total: results.total,
          pages: Math.ceil(results.total / limit)
        };
      }

      res.json({
        query: searchQuery,
        type: type || 'all',
        results
      });
    } catch (e) {
      console.error('Ошибка поиска:', e);
      res.status(500).json({ 
        message: 'Ошибка поиска',
        error: e.message 
      });
    }
  }

  // Поиск пользователей (для упоминаний)
  async searchUsers(req, res) {
    try {
      const { q, limit = 10 } = req.query;

      if (!q || q.length < 1) {
        return res.json([]);
      }

      const users = await prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: q, mode: 'insensitive' } },
            { fullName: { contains: q, mode: 'insensitive' } }
          ]
        },
        select: {
          id: true,
          fullName: true,
          username: true,
          avatar: true
        },
        take: parseInt(limit)
      });

      res.json(users);
    } catch (e) {
      console.error('Ошибка поиска пользователей:', e);
      res.status(500).json({ 
        message: 'Ошибка поиска пользователей',
        error: e.message 
      });
    }
  }

  // Поиск проектов для добавления в пост
  async searchProjects(req, res) {
    try {
      const userId = req.user.id;
      const { q, limit = 10 } = req.query;

      const projects = await prisma.project.findMany({
        where: {
          userId,
          OR: [
            { name: { contains: q, mode: 'insensitive' } }
          ]
        },
        select: {
          id: true,
          name: true,
          icon: true,
          description: true
        },
        take: parseInt(limit)
      });

      res.json(projects);
    } catch (e) {
      console.error('Ошибка поиска проектов:', e);
      res.status(500).json({ 
        message: 'Ошибка поиска проектов',
        error: e.message 
      });
    }
  }
}

module.exports = new SearchController();