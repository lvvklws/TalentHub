import { useParams, useNavigate } from 'react-router-dom';
import { usePost, useDeletePost } from '../hooks/usePosts';
import PostCard from '../components/posts/PostCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const PostDetails = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { data: post, isLoading } = usePost(postId);
  const deletePostMutation = useDeletePost();

  const handleDelete = async (postId) => {
    if (window.confirm('Удалить пост?')) {
      await deletePostMutation.mutateAsync(postId);
      navigate(-1);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Пост не найден</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PostCard post={post} onDelete={handleDelete} />
    </div>
  );
};

export default PostDetails;