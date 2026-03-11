import { useRef, useCallback } from 'react';
import { useFeed, useDeletePost } from '../hooks/usePosts';
import PostCard from '../components/posts/PostCard';
import CreatePost from '../components/posts/CreatePost';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Feed = () => {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useFeed();
  const deletePostMutation = useDeletePost();
  const observerRef = useRef();

  const posts = data?.pages?.flatMap(page => page) || [];

  const lastPostRef = useCallback((node) => {
    if (isFetchingNextPage) return;
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage();
      }
    });

    if (node) observerRef.current.observe(node);
  }, [isFetchingNextPage, hasNextPage, fetchNextPage]);

  const handleDelete = async (postId) => {
    if (window.confirm('Удалить пост?')) {
      await deletePostMutation.mutateAsync(postId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <CreatePost onSuccess={() => window.scrollTo(0, 0)} />

      {posts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <p className="text-gray-500">В ленте пока нет постов</p>
          <p className="text-sm text-gray-400 mt-2">
            Подпишитесь на других пользователей, чтобы видеть их обновления
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post, index) => (
            <div
              key={post.id}
              ref={index === posts.length - 1 ? lastPostRef : undefined}
            >
              <PostCard post={post} onDelete={handleDelete} />
            </div>
          ))}
        </div>
      )}

      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <LoadingSpinner />
        </div>
      )}
    </div>
  );
};

export default Feed;