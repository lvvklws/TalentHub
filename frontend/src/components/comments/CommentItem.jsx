import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { 
  HeartIcon, 
  ChatBubbleLeftIcon,
  EllipsisHorizontalIcon,
  TrashIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import { useAuth } from '../../context/AuthContext';
import { useToggleCommentLike } from '../../hooks/useLikes';

const CommentItem = ({ 
  comment, 
  onReply, 
  onEdit, 
  onDelete,
  depth = 0 
}) => {
  const { user } = useAuth();
  const [showReply, setShowReply] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const likeMutation = useToggleCommentLike();

  const isOwner = user?.id === comment.user.id;
  const likeCount = comment._count?.likes || 0;
  const isLiked = comment.likedByCurrentUser || false;

  const handleLike = () => {
    likeMutation.mutate(comment.id);
  };

  const handleSubmitReply = () => {
    if (replyContent.trim()) {
      onReply(comment.id, replyContent);
      setReplyContent('');
      setShowReply(false);
    }
  };

  return (
    <div className={`${depth > 0 ? 'ml-8' : ''}`}>
      <div className="flex space-x-3 py-3">
        <Link to={`/profile/${comment.user.username}`}>
          {comment.user.avatar ? (
            <img 
              src={`http://localhost:5000${comment.user.avatar}`}
              alt={comment.user.fullName}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600 font-medium text-sm">
                {comment.user.fullName.charAt(0)}
              </span>
            </div>
          )}
        </Link>

        <div className="flex-1">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <Link to={`/profile/${comment.user.username}`} className="font-medium text-gray-900 hover:underline">
                {comment.user.fullName}
              </Link>
              <span className="text-xs text-gray-500">
                {formatDistanceToNow(new Date(comment.createdAt), { 
                  addSuffix: true,
                  locale: ru 
                })}
              </span>
            </div>
            <p className="text-gray-800">{comment.content}</p>
          </div>

          {/* Comment Actions */}
          <div className="flex items-center space-x-4 mt-1 ml-1">
            <button
              onClick={handleLike}
              className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors text-sm"
            >
              {isLiked ? (
                <HeartIconSolid className="h-4 w-4 text-red-500" />
              ) : (
                <HeartIcon className="h-4 w-4" />
              )}
              <span>{likeCount}</span>
            </button>

            <button
              onClick={() => setShowReply(!showReply)}
              className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition-colors text-sm"
            >
              <ChatBubbleLeftIcon className="h-4 w-4" />
              <span>Ответить</span>
            </button>

            {/* Comment Menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <EllipsisHorizontalIcon className="h-4 w-4 text-gray-500" />
              </button>

              {showMenu && (
                <div className="absolute left-0 mt-1 w-40 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-10">
                  <div className="py-1">
                    {isOwner ? (
                      <>
                        <button
                          onClick={() => {
                            setShowMenu(false);
                            onEdit(comment);
                          }}
                          className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <PencilIcon className="h-4 w-4 mr-2 text-gray-500" />
                          Редактировать
                        </button>
                        <button
                          onClick={() => {
                            setShowMenu(false);
                            onDelete(comment.id);
                          }}
                          className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-gray-100"
                        >
                          <TrashIcon className="h-4 w-4 mr-2 text-red-500" />
                          Удалить
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Reply Form */}
          {showReply && (
            <div className="mt-2 flex space-x-2">
              <input
                type="text"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Напишите ответ..."
                className="flex-1 rounded-lg border-gray-300 text-sm focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                onClick={handleSubmitReply}
                className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                Ответить
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Replies */}
      {comment.replies?.length > 0 && (
        <div className="ml-8">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentItem;