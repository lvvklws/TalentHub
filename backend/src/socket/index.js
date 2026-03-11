const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your_default_secret_key';

// Хранилище онлайн пользователей
const onlineUsers = new Map();

function initializeSocket(server) {
  const io = socketIO(server, {
    cors: {
      origin: "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Middleware для аутентификации
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: { 
          id: true, 
          fullName: true, 
          username: true, 
          avatar: true 
        }
      });

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user.id;
      socket.user = user;
      next();
    } catch (e) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log('🔵 User connected:', socket.userId, socket.user.username);
    
    // Добавляем пользователя в онлайн
    onlineUsers.set(socket.userId, {
      userId: socket.userId,
      socketId: socket.id,
      username: socket.user.username,
      lastSeen: new Date()
    });

    // Присоединяемся к комнате пользователя
    socket.join(`user:${socket.userId}`);

    // Отправляем всем обновленный список онлайн
    io.emit('online-users', Array.from(onlineUsers.values()));

    // Обработка личных сообщений
// Обработка личных сообщений
socket.on('send-message', async (data) => {
  try {
    const { receiverId, content } = data;

    // Сохраняем сообщение в БД
    const message = await prisma.message.create({
      data: {
        content,
        senderId: socket.userId,
        receiverId: parseInt(receiverId)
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

    // Создаем уведомление
    await prisma.notification.create({
      data: {
        type: 'message',
        userId: parseInt(receiverId),
        actorId: socket.userId,
        entityId: message.id
      }
    });

    // Отправляем сообщение получателю
    io.to(`user:${receiverId}`).emit('new-message', message);

    // Отправляем уведомление о новом сообщении
    io.to(`user:${receiverId}`).emit('notification', {
      type: 'message',
      from: socket.user,
      message: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
      timestamp: new Date()
    });

    // Подтверждение отправителю
    socket.emit('message-sent', message);
  } catch (e) {
    console.error('Error sending message:', e);
    socket.emit('message-error', { error: 'Failed to send message' });
  }
});

    // Отметка о прочтении сообщений
    socket.on('mark-read', async (data) => {
      try {
        const { senderId } = data;

        // Обновляем статус сообщений
        await prisma.message.updateMany({
          where: {
            senderId: parseInt(senderId),
            receiverId: socket.userId,
            read: false
          },
          data: { read: true }
        });

        // Уведомляем отправителя, что сообщения прочитаны
        io.to(`user:${senderId}`).emit('messages-read', {
          readerId: socket.userId,
          timestamp: new Date()
        });
      } catch (e) {
        console.error('Error marking messages as read:', e);
      }
    });

    // Печатает сообщение
    socket.on('typing', (data) => {
      const { receiverId, isTyping } = data;
      io.to(`user:${receiverId}`).emit('user-typing', {
        userId: socket.userId,
        username: socket.user.username,
        isTyping
      });
    });

    // Подписка на уведомления о лайках/комментариях
    socket.on('subscribe-to-post', (postId) => {
      socket.join(`post:${postId}`);
    });

    socket.on('unsubscribe-from-post', (postId) => {
      socket.leave(`post:${postId}`);
    });

    // Отправка уведомления о новом комментарии
    socket.on('new-comment', async (data) => {
      try {
        const { postId, comment, postAuthorId } = data;

        // Создаем уведомление в БД
        if (postAuthorId !== socket.userId) {
          await prisma.notification.create({
            data: {
              type: 'comment',
              userId: postAuthorId,
              actorId: socket.userId,
              entityId: postId
            }
          });

          // Отправляем уведомление автору поста
          io.to(`user:${postAuthorId}`).emit('notification', {
            type: 'comment',
            from: socket.user,
            postId,
            comment: comment.substring(0, 100),
            timestamp: new Date()
          });
        }

        // Отправляем всем в комнате поста
        io.to(`post:${postId}`).emit('new-comment', {
          ...comment,
          user: socket.user
        });
      } catch (e) {
        console.error('Error sending comment notification:', e);
      }
    });

    // Отправка уведомления о новом лайке
    socket.on('new-like', async (data) => {
      try {
        const { postId, postAuthorId } = data;

        if (postAuthorId !== socket.userId) {
          await prisma.notification.create({
            data: {
              type: 'like',
              userId: postAuthorId,
              actorId: socket.userId,
              entityId: postId
            }
          });

          io.to(`user:${postAuthorId}`).emit('notification', {
            type: 'like',
            from: socket.user,
            postId,
            timestamp: new Date()
          });
        }
      } catch (e) {
        console.error('Error sending like notification:', e);
      }
    });

    // Отправка уведомления о новом подписчике
    socket.on('new-follower', async (data) => {
      try {
        const { followingId } = data;

        if (followingId !== socket.userId) {
          await prisma.notification.create({
            data: {
              type: 'follow',
              userId: followingId,
              actorId: socket.userId,
              entityId: socket.userId
            }
          });

          io.to(`user:${followingId}`).emit('notification', {
            type: 'follow',
            from: socket.user,
            timestamp: new Date()
          });
        }
      } catch (e) {
        console.error('Error sending follow notification:', e);
      }
    });

    // Отключение пользователя
    socket.on('disconnect', () => {
      console.log('🔴 User disconnected:', socket.userId);
      
      // Удаляем пользователя из онлайн
      onlineUsers.delete(socket.userId);
      
      // Обновляем список онлайн
      io.emit('online-users', Array.from(onlineUsers.values()));
    });
  });

  return io;
}

module.exports = { initializeSocket };