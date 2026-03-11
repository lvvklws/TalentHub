require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');

const app = express();
const server = http.createServer(app);

// Импорт роутов
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/user/userRoutes');
const projectRoutes = require('./routes/project/projectRoutes');
const postRoutes = require('./routes/post/postRoutes');
const releaseRoutes = require('./routes/release/releaseRoutes');
const commentRoutes = require('./routes/comment/commentRoutes');
const likeRoutes = require('./routes/like/likeRoutes');
const messageRoutes = require('./routes/message/messageRoutes');
const notificationRoutes = require('./routes/notification/notificationRoutes');
const searchRoutes = require('./routes/search/searchRoutes');
const recommendationRoutes = require('./routes/recommendation/recommendationRoutes');
const adminRoutes = require('./routes/admin/adminRoutes');
const skillRoutes = require('./routes/skills/skillRoutes');



// Импорт socket.io
const { initializeSocket } = require('./socket');

const PORT = process.env.PORT || 5000;

const corsOptions = {
  origin: ['http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Подключаем роуты
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/releases', releaseRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/skills', skillRoutes);

// Инициализируем socket.io
const io = initializeSocket(server);
app.set('io', io); // добавляем эту строку

server.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});

// Prisma client
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
});

process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

module.exports = prisma;