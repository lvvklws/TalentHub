const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class NotificationController {
  // Получение уведомлений пользователя
  async getNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20, unreadOnly = false } = req.query;
      const skip = (page - 1) * limit;

      const where = { userId };
      if (unreadOnly === 'true') {
        where.read = false;
      }

      const notifications = await prisma.notification.findMany({
        where,
        include: {
          actor: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: parseInt(skip),
        take: parseInt(limit)
      });

      const total = await prisma.notification.count({ where });
      const unreadCount = await prisma.notification.count({
        where: { userId, read: false }
      });

      res.json({
        notifications,
        unreadCount,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения уведомлений:', e);
      res.status(500).json({ 
        message: 'Ошибка получения уведомлений',
        error: e.message 
      });
    }
  }

  // Отметить уведомление как прочитанное
  async markAsRead(req, res) {
    try {
      const userId = req.user.id;
      const notificationId = parseInt(req.params.id);

      const notification = await prisma.notification.findFirst({
        where: { id: notificationId, userId }
      });

      if (!notification) {
        return res.status(404).json({ message: 'Уведомление не найдено' });
      }

      await prisma.notification.update({
        where: { id: notificationId },
        data: { read: true }
      });

      res.json({ message: 'Уведомление отмечено как прочитанное' });
    } catch (e) {
      console.error('Ошибка отметки уведомления:', e);
      res.status(500).json({ 
        message: 'Ошибка отметки уведомления',
        error: e.message 
      });
    }
  }

  // Отметить все уведомления как прочитанные
  async markAllAsRead(req, res) {
    try {
      const userId = req.user.id;

      await prisma.notification.updateMany({
        where: { userId, read: false },
        data: { read: true }
      });

      res.json({ message: 'Все уведомления отмечены как прочитанные' });
    } catch (e) {
      console.error('Ошибка отметки всех уведомлений:', e);
      res.status(500).json({ 
        message: 'Ошибка отметки уведомлений',
        error: e.message 
      });
    }
  }

  // Удалить уведомление
  async deleteNotification(req, res) {
    try {
      const userId = req.user.id;
      const notificationId = parseInt(req.params.id);

      await prisma.notification.deleteMany({
        where: { id: notificationId, userId }
      });

      res.json({ message: 'Уведомление удалено' });
    } catch (e) {
      console.error('Ошибка удаления уведомления:', e);
      res.status(500).json({ 
        message: 'Ошибка удаления уведомления',
        error: e.message 
      });
    }
  }
}

module.exports = new NotificationController();