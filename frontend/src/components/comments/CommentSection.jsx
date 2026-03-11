import { useState } from 'react';
import { useComments, useAddComment, useDeleteComment } from '../../hooks/useComments';
import CommentItem from './CommentItem';
import Button from '../ui/Button';

const CommentSection = ({ postId }) => {
  const [newComment, setNewComment] = useState('');
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useComments(postId);
  const addCommentMutation = useAddComment(postId);
  const deleteCommentMutation = useDeleteComment(postId);

  const comments = data?.pages?.flatMap(page => page) || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newComment.trim()) {
      addCommentMutation.mutate({ content: newComment });
      setNewComment('');
    }
  };

  const handleReply = (parentId, content) => {
    addCommentMutation.mutate({ content, parentId });
  };

  const handleDelete = (commentId) => {
    if (window.confirm('Удалить комментарий?')) {
      deleteCommentMutation.mutate(commentId);
    }
  };

  return (
    <div className="border-t border-gray-100 pt-4">
      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="flex items-start space-x-3 mb-4">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Напишите комментарий..."
          className="flex-1 rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
        />
        <Button type="submit" size="sm" loading={addCommentMutation.isPending}>
          Отправить
        </Button>
      </form>

      {/* Comments List */}
      <div className="space-y-2">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            onReply={handleReply}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Load More */}
      {hasNextPage && (
        <div className="text-center mt-4">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            {isFetchingNextPage ? 'Загрузка...' : 'Загрузить еще'}
          </button>
        </div>
      )}
    </div>
  );
};

export default CommentSection;