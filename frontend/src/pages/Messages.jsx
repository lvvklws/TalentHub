import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useConversations, useMessages, useSendMessage } from '../hooks/useMessages';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import socketService from '../socket';
// import avatarPlaceholder from '../assets/avatar-placeholder.png';

const Messages = () => {
  const { user } = useAuth();
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const { data: conversations, isLoading: conversationsLoading } = useConversations();
  const { data: messages, isLoading: messagesLoading, refetch: refetchMessages } = useMessages(selectedUser?.id);
  const sendMessageMutation = useSendMessage();

  // Подключение к socket
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      socketService.connect(token);
    }

    return () => {
      socketService.disconnect();
    };
  }, []);

  // Подписка на события
  useEffect(() => {
    const handleNewMessage = (message) => {
      if (selectedUser?.id === message.sender.id || selectedUser?.id === message.receiver.id) {
        refetchMessages();
      }
      // Обновляем список диалогов
      refetchConversations();
    };

    const handleTyping = ({ userId, isTyping }) => {
      setTypingUsers(prev => ({
        ...prev,
        [userId]: isTyping
      }));
    };

    const handleMessagesRead = ({ readerId }) => {
      if (selectedUser?.id === readerId) {
        refetchMessages();
      }
    };

    socketService.on('new-message', handleNewMessage);
    socketService.on('user-typing', handleTyping);
    socketService.on('messages-read', handleMessagesRead);

    return () => {
      socketService.off('new-message', handleNewMessage);
      socketService.off('user-typing', handleTyping);
      socketService.off('messages-read', handleMessagesRead);
    };
  }, [selectedUser, refetchMessages]);

  // Скролл к последнему сообщению
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

const handleSendMessage = async (e) => {
  e.preventDefault();
  if (!messageText.trim() || !selectedUser) return;

  const content = messageText;
  setMessageText(''); // Очищаем поле сразу для лучшего UX

  try {
    // Отправляем только через REST API
    await sendMessageMutation.mutateAsync({
      userId: selectedUser.id,
      content
    });
    
    // НЕ отправляем через socket - сервер сам отправит socket-событие
    // socketService.sendMessage(selectedUser.id, content);
    
  } catch (error) {
    console.error('Error sending message:', error);
    setMessageText(content); // Возвращаем текст обратно при ошибке
  }
};

  const handleTyping = (isTyping) => {
    if (!selectedUser) return;

    socketService.sendTyping(selectedUser.id, isTyping);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (isTyping) {
      typingTimeoutRef.current = setTimeout(() => {
        socketService.sendTyping(selectedUser.id, false);
      }, 2000);
    }
  };

  const handleSelectUser = (conversation) => {
    setSelectedUser(conversation.user);
    socketService.markMessagesRead(conversation.user.id);
  };

  if (conversationsLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="flex h-full">
        {/* Conversations List */}
        <div className="w-80 border-r border-gray-200 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Сообщения</h2>
          </div>
          
          {conversations?.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              Нет диалогов
            </div>
          ) : (
            conversations?.map((conv) => (
              <button
                key={conv.user.id}
                onClick={() => handleSelectUser(conv)}
                className={`w-full p-4 flex items-start space-x-3 hover:bg-gray-50 transition-colors ${
                  selectedUser?.id === conv.user.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="relative">
                  {conv.user.avatar ? (
                    <img
                      src={`http://localhost:5000${conv.user.avatar}`}
                      alt={conv.user.fullName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-600 font-medium">
                        {conv.user.fullName.charAt(0)}
                      </span>
                    </div>
                  )}
                  {typingUsers[conv.user.id] && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></span>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {conv.user.fullName}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(conv.lastMessage.createdAt), {
                        addSuffix: true,
                        locale: ru
                      })}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-500 truncate">
                    {conv.lastMessage.senderId === user?.id ? 'Вы: ' : ''}
                    {conv.lastMessage.content}
                  </p>
                  
                  {conv.unreadCount > 0 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                      {conv.unreadCount} новых
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 flex items-center space-x-3">
                {selectedUser.avatar ? (
                  <img
                    src={`http://localhost:5000${selectedUser.avatar}`}
                    alt={selectedUser.fullName}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 font-medium text-sm">
                      {selectedUser.fullName.charAt(0)}
                    </span>
                  </div>
                )}
                <div>
                  <h3 className="font-medium text-gray-900">{selectedUser.fullName}</h3>
                  <p className="text-xs text-gray-500">@{selectedUser.username}</p>
                </div>
                {typingUsers[selectedUser.id] && (
                  <span className="text-sm text-green-600 ml-auto">
                    печатает...
                  </span>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messagesLoading ? (
                  <div className="flex justify-center py-4">
                    <LoadingSpinner />
                  </div>
                ) : (
                  messages?.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs md:max-w-md rounded-lg px-4 py-2 ${
                          msg.senderId === user?.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className={`text-xs mt-1 ${
                          msg.senderId === user?.id ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {formatDistanceToNow(new Date(msg.createdAt), {
                            addSuffix: true,
                            locale: ru
                          })}
                          {msg.senderId === user?.id && (
                            <span className="ml-2">
                              {msg.read ? '✓✓' : '✓'}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => {
                      setMessageText(e.target.value);
                      handleTyping(true);
                    }}
                    onBlur={() => handleTyping(false)}
                    placeholder="Написать сообщение..."
                    className="flex-1 rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={!messageText.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <PaperAirplaneIcon className="h-5 w-5" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500">
              Выберите диалог для начала общения
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;