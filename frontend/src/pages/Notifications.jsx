import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications, useMarkAsRead, useDeleteNotification } from '../hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { 
  HeartIcon, 
  ChatBubbleLeftIcon,
  UserPlusIcon,
  MegaphoneIcon,
  CheckCircleIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const Notifications = () => {
  const [filter, setFilter] = useState('all'); // 'all', 'unread'
  const { data, isLoading, refetch } = useNotifications(filter === 'unread');
  const markAsReadMutation = useMarkAsRead();
  const deleteNotificationMutation = useDeleteNotification();

  const getIcon = (type) => {
    switch (type) {
      case 'like':
        return <HeartIcon className="h-5 w-5 text-red-500" />;
      case 'comment':
        return <ChatBubbleLeftIcon className="h-5 w-5 text-blue-500" />;
      case 'follow':
        return <UserPlusIcon className="h-5 w-5 text-green-500" />;
      case 'release':
        return <MegaphoneIcon className="h-5 w-5 text-purple-500" />;
      default:
        return null;
    }
  };

  const getLink = (notification) => {
    switch (notification.type) {
      case 'like':
      case 'comment':
        return `/posts/${notification.entityId}`;
      case 'follow':
        return `/profile/${notification.actor.username}`;
      case 'release':
        return `/projects/${notification.entityId}`;
      default:
        return '#';
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    await markAsReadMutation.mutateAsync(notificationId);
    refetch();
  };

  const handleDelete = async (notificationId) => {
    if (window.confirm('Удалить уведомление?')) {
      await deleteNotificationMutation.mutateAsync(notificationId);
      refetch();
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Уведомления</h1>
          <div className="flex space-x-2">
            <Button
              variant={filter === 'all' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              Все
            </Button>
            <Button
              variant={filter === 'unread' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('unread')}
            >
              Непрочитанные
            </Button>
          </div>
        </div>

        {data?.notifications?.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            {filter === 'all' ? 'У вас нет уведомлений' : 'Нет непрочитанных уведомлений'}
          </p>
        ) : (
          <div className="space-y-2">
            {data?.notifications?.map((notification) => (
              <div
                key={notification.id}
                className={`flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors ${
                  !notification.read ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex-shrink-0 mt-1">
                  {getIcon(notification.type)}
                </div>
                
                <Link
                  to={getLink(notification)}
                  className="flex-1 min-w-0"
                  onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                >
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{notification.actor.fullName}</span>{' '}
                    {notification.type === 'like' && 'оценил(а) ваш пост'}
                    {notification.type === 'comment' && 'прокомментировал(а) ваш пост'}
                    {notification.type === 'follow' && 'подписался(ась) на вас'}
                    {notification.type === 'release' && 'выпустил(а) новый релиз'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDistanceToNow(new Date(notification.createdAt), {
                      addSuffix: true,
                      locale: ru
                    })}
                  </p>
                </Link>

                <div className="flex items-center space-x-1">
                  {!notification.read && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Отметить как прочитанное"
                    >
                      <CheckCircleIcon className="h-5 w-5" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(notification.id)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="Удалить"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Notifications;