import { useState } from 'react';
import { XMarkIcon, UserIcon, DocumentTextIcon, ChatBubbleLeftIcon, CubeIcon, FlagIcon } from '@heroicons/react/24/outline';
import Button from '../ui/Button';

const ReportModal = ({ report, onClose, onSubmit }) => {
  const [action, setAction] = useState('approve');
  const [moderatorNote, setModeratorNote] = useState('');
  const [loading, setLoading] = useState(false);

  const getIcon = () => {
    if (report.reportedUser) return <UserIcon className="h-5 w-5" />;
    if (report.reportedPost) return <DocumentTextIcon className="h-5 w-5" />;
    if (report.reportedComment) return <ChatBubbleLeftIcon className="h-5 w-5" />;
    if (report.reportedProject) return <CubeIcon className="h-5 w-5" />;
    if (report.reportedRelease) return <FlagIcon className="h-5 w-5" />;
    return <FlagIcon className="h-5 w-5" />;
  };

  const getTargetInfo = () => {
    if (report.reportedUser) {
      return {
        type: 'Пользователь',
        name: report.reportedUser.fullName,
        details: `@${report.reportedUser.username}`
      };
    }
    if (report.reportedPost) {
      return {
        type: 'Пост',
        name: `Пост #${report.reportedPost.id}`,
        details: report.reportedPost.content?.substring(0, 100) + '...'
      };
    }
    if (report.reportedComment) {
      return {
        type: 'Комментарий',
        name: report.reportedComment.content?.substring(0, 50) + '...',
        details: `Автор: @${report.reportedComment.user?.username}`
      };
    }
    if (report.reportedProject) {
      return {
        type: 'Проект',
        name: report.reportedProject.name,
        details: `Автор: @${report.reportedProject.user?.username}`
      };
    }
    if (report.reportedRelease) {
      return {
        type: 'Релиз',
        name: `${report.reportedRelease.project?.name} ${report.reportedRelease.version}`,
        details: report.reportedRelease.title
      };
    }
    return { type: 'Неизвестно', name: '', details: '' };
  };

  const target = getTargetInfo();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(report.id, action, moderatorNote);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Обработка жалобы
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="p-4">
          {/* Report Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-white rounded-lg">
                {getIcon()}
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">
                  Жалоба на {target.type}
                </h4>
                <p className="text-sm text-gray-700 mt-1">
                  <span className="font-medium">Объект:</span> {target.name}
                </p>
                {target.details && (
                  <p className="text-sm text-gray-600 mt-1">
                    {target.details}
                  </p>
                )}
                <p className="text-sm text-gray-700 mt-2">
                  <span className="font-medium">Причина:</span> {report.reason}
                </p>
                {report.description && (
                  <p className="text-sm text-gray-600 mt-1">
                    {report.description}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  От: @{report.reporter?.username}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Action Select */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Действие
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="approve"
                    checked={action === 'approve'}
                    onChange={(e) => setAction(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Одобрить жалобу (применить меры)
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="reject"
                    checked={action === 'reject'}
                    onChange={(e) => setAction(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Отклонить жалобу (без действий)
                  </span>
                </label>
              </div>
            </div>

            {/* Moderator Note */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Заметка модератора
              </label>
              <textarea
                value={moderatorNote}
                onChange={(e) => setModeratorNote(e.target.value)}
                rows="3"
                className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Оставьте комментарий к решению..."
              />
            </div>

            {/* Warning for approve action */}
            {action === 'approve' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  ⚠️ При одобрении жалобы будут применены следующие меры:
                </p>
                <ul className="text-sm text-yellow-700 mt-1 list-disc list-inside">
                  {report.reportedUser && <li>Пользователь будет заблокирован</li>}
                  {report.reportedPost && <li>Пост будет удален</li>}
                  {report.reportedComment && <li>Комментарий будет удален</li>}
                  {report.reportedProject && <li>Проект будет скрыт</li>}
                  {report.reportedRelease && <li>Релиз будет удален</li>}
                </ul>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Отмена
              </Button>
              <Button type="submit" loading={loading}>
                {action === 'approve' ? 'Одобрить' : 'Отклонить'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;