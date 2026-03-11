import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { 
  UserIcon, 
  DocumentTextIcon, 
  ChatBubbleLeftIcon,
  CubeIcon,
  FlagIcon
} from '@heroicons/react/24/outline';

const ReportList = ({ reports, onProcess }) => {
  const getIcon = (report) => {
    if (report.reportedUser) return <UserIcon className="h-5 w-5" />;
    if (report.reportedPost) return <DocumentTextIcon className="h-5 w-5" />;
    if (report.reportedComment) return <ChatBubbleLeftIcon className="h-5 w-5" />;
    if (report.reportedProject) return <CubeIcon className="h-5 w-5" />;
    if (report.reportedRelease) return <FlagIcon className="h-5 w-5" />;
    return <FlagIcon className="h-5 w-5" />;
  };

  const getTargetInfo = (report) => {
    if (report.reportedUser) {
      return {
        type: 'Пользователь',
        name: report.reportedUser.fullName,
        link: `/profile/${report.reportedUser.username}`
      };
    }
    if (report.reportedPost) {
      return {
        type: 'Пост',
        name: `Пост #${report.reportedPost.id}`,
        link: `/posts/${report.reportedPost.id}`
      };
    }
    if (report.reportedComment) {
      return {
        type: 'Комментарий',
        name: report.reportedComment.content.substring(0, 50) + '...',
        link: `/posts/${report.reportedComment.postId}`
      };
    }
    if (report.reportedProject) {
      return {
        type: 'Проект',
        name: report.reportedProject.name,
        link: `/projects/${report.reportedProject.id}`
      };
    }
    if (report.reportedRelease) {
      return {
        type: 'Релиз',
        name: `${report.reportedRelease.project.name} ${report.reportedRelease.version}`,
        link: `/projects/${report.reportedRelease.projectId}`
      };
    }
    return { type: 'Неизвестно', name: '', link: '#' };
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">Ожидает</span>;
      case 'approved':
        return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">Одобрена</span>;
      case 'rejected':
        return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Отклонена</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {reports.map((report) => {
        const target = getTargetInfo(report);
        
        return (
          <div
            key={report.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  {getIcon(report)}
                </div>
                
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-medium text-gray-900">
                      Жалоба на {target.type}
                    </h3>
                    {getStatusBadge(report.status)}
                  </div>
                  
                  <p className="text-sm text-gray-700 mt-1">
                    <span className="font-medium">Причина:</span> {report.reason}
                  </p>
                  
                  {report.description && (
                    <p className="text-sm text-gray-600 mt-1">
                      {report.description}
                    </p>
                  )}
                  
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                    <span>От: @{report.reporter.username}</span>
                    <span>•</span>
                    <span>
                      {format(new Date(report.createdAt), 'dd MMM yyyy, HH:mm', { locale: ru })}
                    </span>
                  </div>

                  {report.moderator && (
                    <div className="mt-2 text-xs text-gray-500">
                      Обработал: @{report.moderator.username}
                      {report.moderatorNote && ` · ${report.moderatorNote}`}
                    </div>
                  )}
                </div>
              </div>

              {report.status === 'pending' && (
                <button
                  onClick={() => onProcess(report)}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Обработать
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ReportList;