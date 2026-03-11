const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class MessageController {
  // Получение списка диалогов
  async getConversations(req, res) {
    try {
      const userId = req.user.id;

      // Получаем все сообщения пользователя
      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: userId },
            { receiverId: userId }
          ]
        },
        include: {
          sender: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          },
          receiver: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      // Группируем по собеседнику
      const conversationsMap = new Map();

      messages.forEach(msg => {
        const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
        const conversationId = otherUser.id;

        if (!conversationsMap.has(conversationId)) {
          conversationsMap.set(conversationId, {
            user: otherUser,
            lastMessage: msg,
            unreadCount: msg.receiverId === userId && !msg.read ? 1 : 0
          });
        } else {
          const conv = conversationsMap.get(conversationId);
          if (msg.receiverId === userId && !msg.read) {
            conv.unreadCount++;
          }
        }
      });

      const conversations = Array.from(conversationsMap.values());
      
      // Сортируем по дате последнего сообщения
      conversations.sort((a, b) => 
        new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
      );

      res.json(conversations);
    } catch (e) {
      console.error('Ошибка получения диалогов:', e);
      res.status(500).json({ 
        message: 'Ошибка получения диалогов',
        error: e.message 
      });
    }
  }

  // Получение переписки с конкретным пользователем
  async getMessages(req, res) {
    try {
      const userId = req.user.id;
      const otherUserId = parseInt(req.params.userId);
      const { page = 1, limit = 50 } = req.query;
      const skip = (page - 1) * limit;

      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: userId, receiverId: otherUserId },
            { senderId: otherUserId, receiverId: userId }
          ]
        },
        include: {
          sender: {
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

      // Отмечаем сообщения как прочитанные
      await prisma.message.updateMany({
        where: {
          senderId: otherUserId,
          receiverId: userId,
          read: false
        },
        data: { read: true }
      });

      const total = await prisma.message.count({
        where: {
          OR: [
            { senderId: userId, receiverId: otherUserId },
            { senderId: otherUserId, receiverId: userId }
          ]
        }
      });

      res.json({
        messages: messages.reverse(), // Возвращаем в хронологическом порядке
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (e) {
      console.error('Ошибка получения сообщений:', e);
      res.status(500).json({ 
        message: 'Ошибка получения сообщений',
        error: e.message 
      });
    }
  }

  // Отправка сообщения (REST, но лучше использовать WebSocket)
  async sendMessage(req, res) {
    try {
      const senderId = req.user.id;
      const receiverId = parseInt(req.params.userId);
      const { content } = req.body;

      if (!content) {
        return res.status(400).json({ message: 'Содержание сообщения обязательно' });
      }

      // Проверяем существование получателя
      const receiver = await prisma.user.findUnique({
        where: { id: receiverId }
      });

      if (!receiver) {
        return res.status(404).json({ message: 'Получатель не найден' });
      }

      const message = await prisma.message.create({
        data: {
          content,
          senderId,
          receiverId
        },
        include: {
          sender: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          },
          receiver: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true
            }
          }
        }
      });

      // Создаем уведомление для получателя
      await prisma.notification.create({
        data: {
          type: 'message',
          userId: receiverId,
          actorId: senderId,
          entityId: message.id
        }
      });

      // Здесь можно добавить отправку через WebSocket
      // Но пока возвращаем через REST
        const io = req.app.get('io'); // получаем экземпляр socket.io из app
        io.to(`user:${receiverId}`).emit('new-message', message);

      res.status(201).json(message);
    } catch (e) {
      console.error('Ошибка отправки сообщения:', e);
      res.status(500).json({ 
        message: 'Ошибка отправки сообщения',
        error: e.message 
      });
    }
  }

  // Удаление сообщения
  async deleteMessage(req, res) {
    try {
      const userId = req.user.id;
      const messageId = parseInt(req.params.messageId);

      // Проверяем, что сообщение принадлежит пользователю
      const message = await prisma.message.findFirst({
        where: { id: messageId, senderId: userId }
      });

      if (!message) {
        return res.status(403).json({ message: 'Нет доступа к сообщению' });
      }

      await prisma.message.delete({
        where: { id: messageId }
      });

      res.json({ message: 'Сообщение удалено' });
    } catch (e) {
      console.error('Ошибка удаления сообщения:', e);
      res.status(500).json({ 
        message: 'Ошибка удаления сообщения',
        error: e.message 
      });
    }
  }
}

module.exports = new MessageController();