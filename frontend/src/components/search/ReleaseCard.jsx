import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const ReleaseCard = ({ release }) => {
  return (
    <Link to={`/projects/${release.project.id}`}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            {release.project.icon ? (
              <img
                src={`http://localhost:5000${release.project.icon}`}
                alt={release.project.name}
                className="h-10 w-10 rounded-lg object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <span className="text-blue-600 font-medium text-lg">📦</span>
              </div>
            )}
            
            <div>
              <h3 className="font-medium text-gray-900">
                {release.title}
                <span className="ml-2 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  {release.version}
                </span>
              </h3>
              <p className="text-sm text-gray-500">
                {release.project.name} by @{release.project.user?.username}
              </p>
            </div>
          </div>

          <div className="flex items-center text-gray-400">
            <ArrowDownTrayIcon className="h-5 w-5" />
            <span className="ml-1 text-sm">{release._count?.downloads || 0}</span>
          </div>
        </div>

        {release.description && (
          <p className="text-sm text-gray-600 mt-2 line-clamp-2">
            {release.description}
          </p>
        )}

        <p className="text-xs text-gray-400 mt-2">
          {formatDistanceToNow(new Date(release.createdAt), {
            addSuffix: true,
            locale: ru
          })}
        </p>
      </div>
    </Link>
  );
};

export default ReleaseCard;