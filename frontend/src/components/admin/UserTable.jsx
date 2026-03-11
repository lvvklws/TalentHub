import { useState } from 'react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import {
  ShieldCheckIcon,
  ShieldExclamationIcon,
  LockClosedIcon,
  LockOpenIcon,
  PencilIcon,
  UserIcon
} from '@heroicons/react/24/outline';

const UserTable = ({ users, onBlock, onUnblock, onChangeRole }) => {
  const [roleMenu, setRoleMenu] = useState(null);

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Админ</span>;
      case 'moderator':
        return <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">Модератор</span>;
      default:
        return <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">Пользователь</span>;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Пользователь
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Роль
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Статус
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Дата регистрации
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Статистика
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Действия
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10">
                    {user.avatar ? (
                      <img
                        className="h-10 w-10 rounded-full object-cover"
                        src={`http://localhost:5000${user.avatar}`}
                        alt=""
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <UserIcon className="h-5 w-5 text-blue-600" />
                      </div>
                    )}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {user.fullName}
                    </div>
                    <div className="text-sm text-gray-500">
                      @{user.username} · {user.email}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getRoleBadge(user.role)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {user.isBlocked ? (
                  <span className="text-sm text-red-600 flex items-center">
                    <LockClosedIcon className="h-4 w-4 mr-1" />
                    Заблокирован
                    {user.blockReason && (
                      <span className="text-xs text-gray-500 ml-1">
                        ({user.blockReason})
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-sm text-green-600 flex items-center">
                    <LockOpenIcon className="h-4 w-4 mr-1" />
                    Активен
                  </span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {format(new Date(user.createdAt), 'dd MMM yyyy', { locale: ru })}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div>Проекты: {user._count?.projects || 0}</div>
                <div>Посты: {user._count?.posts || 0}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex items-center justify-end space-x-2">
                  {/* Role Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setRoleMenu(roleMenu === user.id ? null : user.id)}
                      className="text-gray-400 hover:text-blue-600"
                      title="Изменить роль"
                    >
                      <ShieldCheckIcon className="h-5 w-5" />
                    </button>
                    
                    {roleMenu === user.id && (
                      <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                        <div className="py-1">
                          <button
                            onClick={() => {
                              onChangeRole(user.id, 'user');
                              setRoleMenu(null);
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            Пользователь
                          </button>
                          <button
                            onClick={() => {
                              onChangeRole(user.id, 'moderator');
                              setRoleMenu(null);
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            Модератор
                          </button>
                          <button
                            onClick={() => {
                              onChangeRole(user.id, 'admin');
                              setRoleMenu(null);
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            Админ
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Block/Unblock */}
                  {user.isBlocked ? (
                    <button
                      onClick={() => onUnblock(user.id)}
                      className="text-gray-400 hover:text-green-600"
                      title="Разблокировать"
                    >
                      <LockOpenIcon className="h-5 w-5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onBlock(user)}
                      className="text-gray-400 hover:text-red-600"
                      title="Заблокировать"
                    >
                      <LockClosedIcon className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;