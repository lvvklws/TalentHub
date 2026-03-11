import { Fragment, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Transition } from '@headlessui/react';
import { 
  BellIcon, 
  HeartIcon, 
  ChatBubbleLeftIcon,
  UserPlusIcon,
  MegaphoneIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { useNotifications, useMarkAllAsRead } from '../../hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import socketService from '../../socket';

const NotificationDropdown = () => {
  const { data, refetch } = useNotifications();
  const markAllAsReadMutation = useMarkAllAsRead();

  useEffect(() => {
    const handleNewNotification = () => {
      refetch();
    };

    socketService.on('notification', handleNewNotification);

    return () => {
      socketService.off('notification', handleNewNotification);
    };
  }, [refetch]);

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
        return <BellIcon className="h-5 w-5 text-gray-500" />;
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

  return (
    <Menu as="div" className="relative">
      <Menu.Button className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full relative">
        <BellIcon className="h-6 w-6" />
        {data?.unreadCount > 0 && (
          <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
        )}
      </Menu.Button>

      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items className="absolute right-0 mt-2 w-80 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900">Уведомления</h3>
              {data?.unreadCount > 0 && (
                <button
                  onClick={() => markAllAsReadMutation.mutate()}
                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center"
                >
                  <CheckCircleIcon className="h-4 w-4 mr-1" />
                  Прочитать все
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {data?.notifications?.length === 0 ? (
              <div className="p-4 text-center text-gray-500 text-sm">
                Нет уведомлений
              </div>
            ) : (
              data?.notifications?.map((notification) => (
                <Menu.Item key={notification.id}>
                  {({ active }) => (
                    <Link
                      to={getLink(notification)}
                      className={`block p-3 hover:bg-gray-50 transition-colors ${
                        !notification.read ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">
                              {notification.actor.fullName}
                            </span>{' '}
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
                        </div>
                        {!notification.read && (
                          <div className="h-2 w-2 bg-blue-600 rounded-full"></div>
                        )}
                      </div>
                    </Link>
                  )}
                </Menu.Item>
              ))
            )}
          </div>

          <div className="p-2 border-t border-gray-200">
            <Link
              to="/notifications"
              className="block text-center text-sm text-blue-600 hover:text-blue-700 py-1"
            >
              Все уведомления
            </Link>
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
};

export default NotificationDropdown;