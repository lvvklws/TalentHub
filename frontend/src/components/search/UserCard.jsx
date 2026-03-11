import { Link } from 'react-router-dom';
import { UserIcon } from '@heroicons/react/24/outline';

const UserCard = ({ user }) => {
  return (
    <Link to={`/profile/${user.username}`}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
        <div className="flex items-center space-x-3">
          {user.avatar ? (
            <img
              src={`http://localhost:5000${user.avatar}`}
              alt={user.fullName}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
              <UserIcon className="h-6 w-6 text-blue-600" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {user.fullName}
            </h3>
            <p className="text-sm text-gray-500 truncate">@{user.username}</p>
            {user.bio && (
              <p className="text-xs text-gray-400 mt-1 line-clamp-1">{user.bio}</p>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
          <div className="flex space-x-3">
            <span>📦 {user._count?.projects || 0}</span>
            <span>👥 {user._count?.followers || 0}</span>
          </div>
          {user.isFollowing && (
            <span className="text-blue-600">Вы подписаны</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default UserCard;