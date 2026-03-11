import { useAuth } from '../../context/AuthContext';
import { useFollowUser, useUnfollowUser } from '../../hooks/useProfile';
import Button from '../ui/Button';
import { 
  EnvelopeIcon, 
  MapPinIcon, 
  LinkIcon,
  UserPlusIcon,
  UserMinusIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

const ProfileHeader = ({ profile, isOwner }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const followMutation = useFollowUser(profile.username);
  const unfollowMutation = useUnfollowUser(profile.username);

  const isFollowing = profile.isFollowing || false;

  const handleFollow = async () => {
    if (isFollowing) {
      await unfollowMutation.mutateAsync(profile.id);
    } else {
      await followMutation.mutateAsync(profile.id);
    }
  };

  const handleEditClick = () => {
    navigate('/profile/edit');
  };

  const stats = [
    { label: 'Проекты', value: profile._count?.projects || 0 },
    { label: 'Посты', value: profile._count?.posts || 0 },
    { label: 'Подписчики', value: profile._count?.followers || 0 },
    { label: 'Подписки', value: profile._count?.following || 0 },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Avatar and Main Info - без градиента сверху */}
      <div className="px-6 pt-6 pb-6">
        <div className="flex justify-between items-start">
          <div className="flex space-x-4">
            {/* Avatar */}
            <div className="relative">
              {profile.avatar ? (
                <img
                  src={`http://localhost:5000${profile.avatar}`}
                  alt={profile.fullName}
                  className="h-20 w-20 rounded-full border-4 border-white object-cover shadow-sm"
                />
              ) : (
                <div className="h-20 w-20 rounded-full border-4 border-white bg-blue-100 flex items-center justify-center shadow-sm">
                  <span className="text-3xl font-medium text-blue-600">
                    {profile.fullName?.charAt(0) || '?'}
                  </span>
                </div>
              )}
            </div>

            {/* Name and Username */}
            <div className="pt-1">
              <h1 className="text-2xl font-bold text-gray-900">{profile.fullName}</h1>
              <p className="text-gray-500">@{profile.username}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-1">
            {isOwner ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleEditClick}
                icon={<PencilIcon className="h-4 w-4 mr-2" />}
              >
                Редактировать
              </Button>
            ) : (
              <Button
                variant={isFollowing ? 'outline' : 'primary'}
                size="sm"
                onClick={handleFollow}
                loading={followMutation.isPending || unfollowMutation.isPending}
                icon={isFollowing ? 
                  <UserMinusIcon className="h-4 w-4 mr-2" /> : 
                  <UserPlusIcon className="h-4 w-4 mr-2" />
                }
              >
                {isFollowing ? 'Отписаться' : 'Подписаться'}
              </Button>
            )}
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="mt-4 text-gray-700">{profile.bio}</p>
        )}

        {/* Profile Details */}
        <div className="mt-4 flex flex-wrap gap-4">
          {profile.location && (
            <div className="flex items-center text-gray-500 text-sm">
              <MapPinIcon className="h-4 w-4 mr-1" />
              {profile.location}
            </div>
          )}
          {profile.website && (
            <div className="flex items-center text-gray-500 text-sm">
              <LinkIcon className="h-4 w-4 mr-1" />
              <a 
                href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                {profile.website.replace(/^https?:\/\//, '')}
              </a>
            </div>
          )}
          {profile.email && (
            <div className="flex items-center text-gray-500 text-sm">
              <EnvelopeIcon className="h-4 w-4 mr-1" />
              <a href={`mailto:${profile.email}`} className="hover:underline">
                {profile.email}
              </a>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="mt-6 flex space-x-6 border-t border-gray-100 pt-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-xl font-semibold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;