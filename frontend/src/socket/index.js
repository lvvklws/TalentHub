import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(token) {
    if (this.socket?.connected) return;

    this.socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket']
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    // Обработка уведомлений
    this.socket.on('notification', (data) => {
      this.emit('notification', data);
    });

    // Обработка новых сообщений
    this.socket.on('new-message', (message) => {
      this.emit('new-message', message);
    });

    // Обработка статуса печатания
    this.socket.on('user-typing', (data) => {
      this.emit('user-typing', data);
    });

    // Обработка прочтения сообщений
    this.socket.on('messages-read', (data) => {
      this.emit('messages-read', data);
    });

    // Список онлайн пользователей
    this.socket.on('online-users', (users) => {
      this.emit('online-users', users);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Отправка сообщения
  sendMessage(receiverId, content) {
    if (this.socket) {
      this.socket.emit('send-message', { receiverId, content });
    }
  }

  // Статус печатания
  sendTyping(receiverId, isTyping) {
    if (this.socket) {
      this.socket.emit('typing', { receiverId, isTyping });
    }
  }

  // Отметка о прочтении
  markMessagesRead(senderId) {
    if (this.socket) {
      this.socket.emit('mark-read', { senderId });
    }
  }

  // Подписка на события
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  // Отписка от событий
  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => callback(data));
    }
  }
}

export default new SocketService();