import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { 
  HeartIcon, 
  ChatBubbleLeftIcon,
  EllipsisHorizontalIcon,
  TrashIcon,
  PencilIcon,
  FlagIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import { useAuth } from '../../context/AuthContext';
import { useTogglePostLike } from '../../hooks/useLikes'; // ← исправлено!
import CommentSection from '../comments/CommentSection';

const PostCard = ({ post, onDelete, onEdit }) => {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const likeMutation = useTogglePostLike(); // ← используется правильный хук

  const isOwner = user?.id === post.user.id;
  const likeCount = post.likesCount || post._count?.likes || 0;
  const commentCount = post.commentsCount || post._count?.comments || 0;
  const isLiked = post.likedByCurrentUser || false;

  const handleLike = () => {
    likeMutation.mutate(post.id);
  };

  const handleReport = () => {
    // TODO: Implement report modal
    console.log('Report post:', post.id);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-4">
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between">
        <Link to={`/profile/${post.user.username}`} className="flex items-center space-x-3">
          {post.user.avatar ? (
            <img 
              src={`http://localhost:5000${post.user.avatar}`}
              alt={post.user.fullName}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600 font-medium">
                {post.user.fullName.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900">{post.user.fullName}</p>
            <p className="text-sm text-gray-500">
              @{post.user.username} · {formatDistanceToNow(new Date(post.createdAt), { 
                addSuffix: true,
                locale: ru 
              })}
            </p>
          </div>
        </Link>

        {/* Project badge if post is about project */}
        {post.project && (
          <Link 
            to={`/projects/${post.project.id}`}
            className="flex items-center space-x-2 bg-gray-100 rounded-full px-3 py-1"
          >
            {post.project.icon && (
              <img 
                src={`http://localhost:5000${post.project.icon}`}
                alt={post.project.name}
                className="h-5 w-5 rounded-full"
              />
            )}
            <span className="text-sm font-medium text-gray-700">
              {post.project.name}
            </span>
          </Link>
        )}

        {/* Post menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <EllipsisHorizontalIcon className="h-5 w-5 text-gray-500" />
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-10">
              <div className="py-1">
                {isOwner ? (
                  <>
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onEdit?.(post);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <PencilIcon className="h-4 w-4 mr-3 text-gray-500" />
                      Редактировать
                    </button>
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onDelete?.(post.id);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      <TrashIcon className="h-4 w-4 mr-3 text-red-500" />
                      Удалить
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      handleReport();
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <FlagIcon className="h-4 w-4 mr-3 text-gray-500" />
                    Пожаловаться
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Post Content */}
      <div className="px-4 pb-2">
        <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
      </div>

      {/* Attachments */}
      {post.attachments?.length > 0 && (
        <div className="px-4 pb-2">
          <div className="grid grid-cols-2 gap-2">
            {post.attachments.map((attachment) => (
              <div key={attachment.id} className="relative">
                {attachment.type === 'image' ? (
                  <img
                    src={`http://localhost:5000${attachment.url}`}
                    alt="Attachment"
                    className="rounded-lg object-cover w-full h-48"
                  />
                ) : (
                  <a
                    href={`http://localhost:5000${attachment.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center p-4 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <span className="text-sm text-gray-700">📎 Скачать файл</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Release badge */}
      {post.release && (
        <div className="px-4 pb-2">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-sm font-medium text-green-800">
              📦 Релиз {post.release.version}
            </p>
            <p className="text-sm text-green-700">{post.release.title}</p>
          </div>
        </div>
      )}

      {/* Post Stats */}
      <div className="px-4 py-2 border-t border-gray-100 flex items-center space-x-6">
        <button
          onClick={handleLike}
          className="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors"
        >
          {isLiked ? (
            <HeartIconSolid className="h-5 w-5 text-red-500" />
          ) : (
            <HeartIcon className="h-5 w-5" />
          )}
          <span className="text-sm">{likeCount}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors"
        >
          <ChatBubbleLeftIcon className="h-5 w-5" />
          <span className="text-sm">{commentCount}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <CommentSection postId={post.id} />
      )}
    </div>
  );
};

export default PostCard;