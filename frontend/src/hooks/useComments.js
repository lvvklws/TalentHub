import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPostComments, addComment, updateComment, deleteComment } from '../api/comments';
import toast from 'react-hot-toast';

export const useComments = (postId) => {
  return useInfiniteQuery({
    queryKey: ['comments', postId],
    queryFn: ({ pageParam = 1 }) => getPostComments(postId, pageParam),
    getNextPageParam: (lastPage) => {
      if (lastPage.data.pagination.page < lastPage.data.pagination.pages) {
        return lastPage.data.pagination.page + 1;
      }
      return undefined;
    },
    enabled: !!postId,
    select: (data) => ({
      pages: data.pages.map(page => page.data.comments),
      pageParams: data.pageParams,
      pagination: data.pages[0]?.data.pagination
    })
  });
};

export const useAddComment = (postId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ content, parentId }) => addComment(postId, content, parentId),
    onSuccess: () => {
      queryClient.invalidateQueries(['comments', postId]);
      queryClient.invalidateQueries(['post', postId]);
      toast.success('Комментарий добавлен');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка добавления комментария');
    }
  });
};

export const useUpdateComment = (postId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, content }) => updateComment(commentId, content),
    onSuccess: () => {
      queryClient.invalidateQueries(['comments', postId]);
      toast.success('Комментарий обновлен');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка обновления комментария');
    }
  });
};

export const useDeleteComment = (postId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteComment,
    onSuccess: () => {
      queryClient.invalidateQueries(['comments', postId]);
      queryClient.invalidateQueries(['post', postId]);
      toast.success('Комментарий удален');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка удаления комментария');
    }
  });
};