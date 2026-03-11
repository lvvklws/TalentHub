import { HeartIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';

const PostActions = ({ 
  likesCount, 
  commentsCount, 
  isLiked, 
  onLike, 
  onCommentClick,
  showComments 
}) => {
  return (
    <div className="flex items-center space-x-6">
      <button
        onClick={onLike}
        className="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors group"
      >
        {isLiked ? (
          <HeartIconSolid className="h-5 w-5 text-red-500" />
        ) : (
          <HeartIcon className="h-5 w-5 group-hover:text-red-500" />
        )}
        <span className="text-sm">{likesCount}</span>
      </button>

      <button
        onClick={onCommentClick}
        className={`flex items-center space-x-2 transition-colors group ${
          showComments ? 'text-blue-500' : 'text-gray-500 hover:text-blue-500'
        }`}
      >
        <ChatBubbleLeftIcon className="h-5 w-5" />
        <span className="text-sm">{commentsCount}</span>
      </button>
    </div>
  );
};

export default PostActions;