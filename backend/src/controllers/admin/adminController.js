const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const path = require('path');
const fs = require('fs');

class AdminController {
  // ========== УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ ==========

  // Получение всех пользователей с фильтрацией
  async getUsers(req, res) {
    try {
      const { 
        page = 1, 
        limit = 20, 
        search, 
        role, 
        isBlocked,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const skip = (page - 1) * limit;

      const where = {};
      
      if (search) {
        where.OR = [
          { fullName: { contains: search, mode: 'insensitive' } },
          { username: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ];
      }
      
      if (role) where.role = role;
      if (isBlocked !== undefined) where.isBlocked = isBlocked === 'true';

      const users = await prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          username: true,
          avatar: true,
          role: true,
          isBlocked: true,
          blockedUntil: true,
          blockReason: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              projects: true,
              posts: true,
              comments: true,
              followers: true,
              following: true
            }
          }
        },
        orderBy: { [sortBy]: sortOrder },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      const total = await prisma.user.count({ where });

      res.json({
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения пользователей:', e);
      res.status(500).json({ 
        message: 'Ошибка получения пользователей',
        error: e.message 
      });
    }
  }

  // Блокировка пользователя
  async blockUser(req, res) {
    try {
      const moderatorId = req.user.id;
      const userId = parseInt(req.params.userId);
      const { reason, duration } = req.body; // duration в днях, null = навсегда

      if (!reason) {
        return res.status(400).json({ message: 'Укажите причину блокировки' });
      }

      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      if (user.role === 'admin') {
        return res.status(403).json({ message: 'Нельзя заблокировать администратора' });
      }

      const blockedUntil = duration ? new Date(Date.now() + duration * 24 * 60 * 60 * 1000) : null;

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          isBlocked: true,
          blockedUntil,
          blockReason: reason
        }
      });

      // Логируем действие
      await prisma.moderationAction.create({
        data: {
          action: 'block_user',
          reason,
          moderatorId,
          targetUserId: userId,
          details: { duration, permanent: !duration }
        }
      });

      // Отправляем уведомление пользователю
      await prisma.notification.create({
        data: {
          type: 'moderation',
          userId,
          actorId: moderatorId,
          entityId: userId,
          details: { action: 'block', reason, blockedUntil }
        }
      });

      res.json({ 
        message: `Пользователь ${user.username} заблокирован`,
        user: updatedUser
      });
    } catch (e) {
      console.error('Ошибка блокировки пользователя:', e);
      res.status(500).json({ 
        message: 'Ошибка блокировки пользователя',
        error: e.message 
      });
    }
  }

  // Разблокировка пользователя
  async unblockUser(req, res) {
    try {
      const moderatorId = req.user.id;
      const userId = parseInt(req.params.userId);

      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          isBlocked: false,
          blockedUntil: null,
          blockReason: null
        }
      });

      // Логируем действие
      await prisma.moderationAction.create({
        data: {
          action: 'unblock_user',
          moderatorId,
          targetUserId: userId
        }
      });

      // Отправляем уведомление
      await prisma.notification.create({
        data: {
          type: 'moderation',
          userId,
          actorId: moderatorId,
          entityId: userId,
          details: { action: 'unblock' }
        }
      });

      res.json({ 
        message: `Пользователь ${user.username} разблокирован`,
        user
      });
    } catch (e) {
      console.error('Ошибка разблокировки пользователя:', e);
      res.status(500).json({ 
        message: 'Ошибка разблокировки пользователя',
        error: e.message 
      });
    }
  }

  // Изменение роли пользователя
  async changeUserRole(req, res) {
    try {
      const moderatorId = req.user.id;
      const userId = parseInt(req.params.userId);
      const { role } = req.body;

      if (!['user', 'moderator', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Некорректная роль' });
      }

      // Только админ может назначать админов
      if (role === 'admin' && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Только администратор может назначать админов' });
      }

      const user = await prisma.user.update({
        where: { id: userId },
        data: { role }
      });

      // Логируем действие
      await prisma.moderationAction.create({
        data: {
          action: 'change_role',
          moderatorId,
          targetUserId: userId,
          details: { newRole: role }
        }
      });

      res.json({ 
        message: `Роль пользователя ${user.username} изменена на ${role}`,
        user
      });
    } catch (e) {
      console.error('Ошибка изменения роли:', e);
      res.status(500).json({ 
        message: 'Ошибка изменения роли',
        error: e.message 
      });
    }
  }

  // ========== УПРАВЛЕНИЕ ЖАЛОБАМИ ==========

  // Создание жалобы (доступно всем пользователям)
  async createReport(req, res) {
    try {
      const reporterId = req.user.id;
      const { reason, description, type, targetId } = req.body;

      if (!reason || !type || !targetId) {
        return res.status(400).json({ 
          message: 'Необходимо указать причину, тип и ID объекта' 
        });
      }

      // Проверяем существование объекта
      let targetExists = false;
      const reportData = {
        reason,
        description,
        reporterId,
        status: 'pending'
      };

      switch (type) {
        case 'user':
          reportData.reportedUserId = parseInt(targetId);
          targetExists = await prisma.user.findUnique({ where: { id: parseInt(targetId) } });
          break;
        case 'project':
          reportData.reportedProjectId = parseInt(targetId);
          targetExists = await prisma.project.findUnique({ where: { id: parseInt(targetId) } });
          break;
        case 'post':
          reportData.reportedPostId = parseInt(targetId);
          targetExists = await prisma.post.findUnique({ where: { id: parseInt(targetId) } });
          break;
        case 'comment':
          reportData.reportedCommentId = parseInt(targetId);
          targetExists = await prisma.comment.findUnique({ where: { id: parseInt(targetId) } });
          break;
        case 'release':
          reportData.reportedReleaseId = parseInt(targetId);
          targetExists = await prisma.release.findUnique({ where: { id: parseInt(targetId) } });
          break;
        default:
          return res.status(400).json({ message: 'Некорректный тип объекта' });
      }

      if (!targetExists) {
        return res.status(404).json({ message: 'Объект не найден' });
      }

      // Проверяем, не создавал ли пользователь уже жалобу на этот объект
      const existingReport = await prisma.report.findFirst({
        where: {
          reporterId,
          OR: [
            { reportedUserId: reportData.reportedUserId },
            { reportedProjectId: reportData.reportedProjectId },
            { reportedPostId: reportData.reportedPostId },
            { reportedCommentId: reportData.reportedCommentId },
            { reportedReleaseId: reportData.reportedReleaseId }
          ],
          status: 'pending'
        }
      });

      if (existingReport) {
        return res.status(400).json({ 
          message: 'Вы уже создали жалобу на этот объект, она ожидает рассмотрения' 
        });
      }

      const report = await prisma.report.create({
        data: reportData,
        include: {
          reporter: {
            select: {
              id: true,
              fullName: true,
              username: true
            }
          }
        }
      });

      res.status(201).json(report);
    } catch (e) {
      console.error('Ошибка создания жалобы:', e);
      res.status(500).json({ 
        message: 'Ошибка создания жалобы',
        error: e.message 
      });
    }
  }

  // Получение списка жалоб (для модераторов)
  async getReports(req, res) {
    try {
      const { 
        page = 1, 
        limit = 20, 
        status = 'pending',
        type 
      } = req.query;

      const skip = (page - 1) * limit;

      const where = { status };
      
      if (type) {
        switch (type) {
          case 'user':
            where.reportedUserId = { not: null };
            break;
          case 'project':
            where.reportedProjectId = { not: null };
            break;
          case 'post':
            where.reportedPostId = { not: null };
            break;
          case 'comment':
            where.reportedCommentId = { not: null };
            break;
          case 'release':
            where.reportedReleaseId = { not: null };
            break;
        }
      }

      const reports = await prisma.report.findMany({
        where,
        include: {
          reporter: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          },
          reportedUser: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true,
              role: true,
              isBlocked: true
            }
          },
          reportedProject: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true
                }
              }
            }
          },
          reportedPost: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true
                }
              }
            }
          },
          reportedComment: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true
                }
              },
              post: {
                select: {
                  id: true
                }
              }
            }
          },
          reportedRelease: {
            include: {
              project: {
                select: {
                  id: true,
                  name: true,
                  user: {
                    select: {
                      username: true
                    }
                  }
                }
              }
            }
          },
          moderator: {
            select: {
              id: true,
              fullName: true,
              username: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      const total = await prisma.report.count({ where });

      res.json({
        reports,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения жалоб:', e);
      res.status(500).json({ 
        message: 'Ошибка получения жалоб',
        error: e.message 
      });
    }
  }

  // Обработка жалобы
  async processReport(req, res) {
    try {
      const moderatorId = req.user.id;
      const reportId = parseInt(req.params.reportId);
      const { action, moderatorNote } = req.body; // action: 'approve', 'reject'

      if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ message: 'Некорректное действие' });
      }

      const report = await prisma.report.findUnique({
        where: { id: reportId },
        include: {
          reportedUser: true,
          reportedProject: true,
          reportedPost: true,
          reportedComment: true,
          reportedRelease: true
        }
      });

      if (!report) {
        return res.status(404).json({ message: 'Жалоба не найдена' });
      }

      if (report.status !== 'pending') {
        return res.status(400).json({ message: 'Жалоба уже обработана' });
      }

      // Если жалоба одобрена, применяем меры
      if (action === 'approve') {
        // Блокируем пользователя, если жалоба на пользователя
        if (report.reportedUser) {
          await prisma.user.update({
            where: { id: report.reportedUser.id },
            data: {
              isBlocked: true,
              blockReason: report.reason
            }
          });
        }
        
        // Удаляем контент, если жалоба на контент
        if (report.reportedPost) {
          await prisma.post.delete({
            where: { id: report.reportedPost.id }
          });
        }
        
        if (report.reportedComment) {
          await prisma.comment.delete({
            where: { id: report.reportedComment.id }
          });
        }
        
        if (report.reportedProject) {
          await prisma.project.update({
            where: { id: report.reportedProject.id },
            data: { isPublic: false }
          });
        }
        
        if (report.reportedRelease) {
          await prisma.release.delete({
            where: { id: report.reportedRelease.id }
          });
        }
      }

      // Обновляем статус жалобы
      const updatedReport = await prisma.report.update({
        where: { id: reportId },
        data: {
          status: action === 'approve' ? 'approved' : 'rejected',
          moderatorId,
          moderatorNote,
          resolvedAt: new Date()
        }
      });

      // Логируем действие
      await prisma.moderationAction.create({
        data: {
          action: action === 'approve' ? 'approve_report' : 'reject_report',
          reason: moderatorNote,
          moderatorId,
          details: { reportId, originalReason: report.reason }
        }
      });

      res.json({ 
        message: `Жалоба ${action === 'approve' ? 'одобрена' : 'отклонена'}`,
        report: updatedReport
      });
    } catch (e) {
      console.error('Ошибка обработки жалобы:', e);
      res.status(500).json({ 
        message: 'Ошибка обработки жалобы',
        error: e.message 
      });
    }
  }

  // ========== МОДЕРАЦИЯ КОНТЕНТА ==========

  // Удаление поста (модератором)
  async deletePost(req, res) {
    try {
      const moderatorId = req.user.id;
      const postId = parseInt(req.params.postId);
      const { reason } = req.body;

      const post = await prisma.post.findUnique({
        where: { id: postId },
        include: {
          user: true,
          attachments: true
        }
      });

      if (!post) {
        return res.status(404).json({ message: 'Пост не найден' });
      }

      // Удаляем файлы вложений
      for (const attachment of post.attachments) {
        const filePath = path.join(__dirname, '../../../', attachment.url);
        try {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (err) {
          console.log('Ошибка удаления файла:', err);
        }
      }

      await prisma.post.delete({
        where: { id: postId }
      });

      // Логируем действие
      await prisma.moderationAction.create({
        data: {
          action: 'delete_post',
          reason,
          moderatorId,
          targetPostId: postId,
          targetUserId: post.userId,
          details: { postTitle: post.content.substring(0, 100) }
        }
      });

      // Уведомляем автора
      await prisma.notification.create({
        data: {
          type: 'moderation',
          userId: post.userId,
          actorId: moderatorId,
          entityId: postId,
          details: { action: 'delete_post', reason }
        }
      });

      res.json({ message: 'Пост удален модератором' });
    } catch (e) {
      console.error('Ошибка удаления поста:', e);
      res.status(500).json({ 
        message: 'Ошибка удаления поста',
        error: e.message 
      });
    }
  }

  // Получение статистики платформы
  // Получение статистики платформы
async getStatistics(req, res) {
  try {
    const now = new Date();
    const today = new Date(now.setHours(0, 0, 0, 0));
    const weekAgo = new Date(now.setDate(now.getDate() - 7));
    const monthAgo = new Date(now.setMonth(now.getMonth() - 1));

    const [
      totalUsers,
      newUsersToday,
      newUsersWeek,
      newUsersMonth,
      totalProjects,
      newProjectsToday,      // Добавляем
      totalPosts,
      newPostsToday,         // Добавляем
      totalComments,
      totalReleases,
      totalDownloads,
      pendingReports,
      resolvedReportsToday,  // Добавляем
      blockedUsers,
      activeUsersToday
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: today } } }),
      prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
      prisma.user.count({ where: { createdAt: { gte: monthAgo } } }),
      prisma.project.count(),
      prisma.project.count({ where: { createdAt: { gte: today } } }), // Новые проекты сегодня
      prisma.post.count(),
      prisma.post.count({ where: { createdAt: { gte: today } } }),    // Новые посты сегодня
      prisma.comment.count(),
      prisma.release.count(),
      prisma.download.count(),
      prisma.report.count({ where: { status: 'pending' } }),
      prisma.report.count({ 
        where: { 
          status: { in: ['approved', 'rejected'] },
          resolvedAt: { gte: today }
        } 
      }), // Решенные жалобы сегодня
      prisma.user.count({ where: { isBlocked: true } }),
      prisma.user.count({
        where: {
          OR: [
            { posts: { some: { createdAt: { gte: today } } } },
            { comments: { some: { createdAt: { gte: today } } } }
          ]
        }
      })
    ]);

    res.json({
      users: {
        total: totalUsers,
        newToday: newUsersToday,
        newWeek: newUsersWeek,
        newMonth: newUsersMonth,
        blocked: blockedUsers,
        activeToday: activeUsersToday
      },
      content: {
        projects: totalProjects,
        newProjects: newProjectsToday,  // Добавляем
        posts: totalPosts,
        newPosts: newPostsToday,        // Добавляем
        comments: totalComments,
        releases: totalReleases,
        downloads: totalDownloads
      },
      moderation: {
        pendingReports,
        resolvedToday: resolvedReportsToday  // Добавляем
      }
    });
  } catch (e) {
    console.error('Ошибка получения статистики:', e);
    res.status(500).json({ 
      message: 'Ошибка получения статистики',
      error: e.message 
    });
  }
}

  // Получение логов модерации
  async getModerationLogs(req, res) {
    try {
      const { page = 1, limit = 50, action } = req.query;
      const skip = (page - 1) * limit;

      const where = {};
      if (action) where.action = action;

      const logs = await prisma.moderationAction.findMany({
        where,
        include: {
          moderator: {
            select: {
              id: true,
              fullName: true,
              username: true
            }
          },
          targetUser: {
            select: {
              id: true,
              fullName: true,
              username: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      const total = await prisma.moderationAction.count({ where });

      res.json({
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения логов модерации:', e);
      res.status(500).json({ 
        message: 'Ошибка получения логов',
        error: e.message 
      });
    }
  }
}

module.exports = new AdminController();