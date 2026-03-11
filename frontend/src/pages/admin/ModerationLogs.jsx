import { useState } from 'react';
import { useModerationLogs } from '../../hooks/useAdmin';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

const ModerationLogs = () => {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const { data, isLoading } = useModerationLogs(page, action);

  const actionLabels = {
    block_user: 'Блокировка пользователя',
    unblock_user: 'Разблокировка пользователя',
    delete_post: 'Удаление поста',
    delete_comment: 'Удаление комментария',
    delete_project: 'Удаление проекта',
    delete_release: 'Удаление релиза',
    approve_report: 'Одобрение жалобы',
    reject_report: 'Отклонение жалобы',
    change_role: 'Изменение роли',
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Логи модерации</h1>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <select
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Все действия</option>
          {Object.entries(actionLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {/* Logs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-200">
          {data?.logs?.map((log) => (
            <div key={log.id} className="p-4 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {actionLabels[log.action] || log.action}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Модератор: @{log.moderator.username}
                  </p>
                  {log.reason && (
                    <p className="text-sm text-gray-500 mt-1">
                      Причина: {log.reason}
                    </p>
                  )}
                  {log.targetUser && (
                    <p className="text-sm text-gray-500">
                      Пользователь: @{log.targetUser.username}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    {format(new Date(log.createdAt), 'dd MMM yyyy HH:mm:ss', { locale: ru })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pagination */}
      {data?.pagination && data.pagination.pages > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`px-3 py-1 rounded-md ${
                page === p
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModerationLogs;