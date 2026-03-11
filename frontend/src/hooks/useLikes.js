import { useMutation, useQueryClient } from '@tanstack/react-query';
import { togglePostLike, toggleCommentLike, toggleReleaseLike } from '../api/likes';
import toast from 'react-hot-toast';

export const useTogglePostLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: togglePostLike,
    onSuccess: (data, postId) => {
      // Инвалидируем все запросы, которые могут содержать этот пост
      queryClient.invalidateQueries(['feed']);
      queryClient.invalidateQueries(['post', postId]);
      queryClient.invalidateQueries(['userPosts']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка при оценке поста');
    }
  });
};

export const useToggleCommentLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleCommentLike,
    onSuccess: (data, commentId) => {
      queryClient.invalidateQueries(['comments']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка при оценке комментария');
    }
  });
};

export const useToggleReleaseLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleReleaseLike,
    onSuccess: () => {
      queryClient.invalidateQueries(['releases']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка при оценке релиза');
    }
  });
};