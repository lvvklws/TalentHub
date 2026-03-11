import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getFeed, getPost, createPost, updatePost, deletePost, getUserPosts, getProjectPosts } from '../api/posts';
import toast from 'react-hot-toast';

export const useFeed = () => {
  return useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({ pageParam = 1 }) => getFeed(pageParam),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination;
      if (pagination?.page < pagination?.pages) {
        return pagination.page + 1;
      }
      return undefined;
    },
    select: (data) => ({
      pages: data.pages.map(page => page?.data?.posts || []),
      pageParams: data.pageParams,
    })
  });
};

export const usePost = (postId) => {
  return useQuery({
    queryKey: ['post', postId],
    queryFn: () => getPost(postId),
    enabled: !!postId,
    select: (data) => data.data
  });
};

export const useUserPosts = (userId, options = {}) => {
  return useInfiniteQuery({
    queryKey: ['userPosts', userId],
    queryFn: ({ pageParam = 1 }) => getUserPosts(userId, pageParam),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination;
      if (pagination?.page < pagination?.pages) {
        return pagination.page + 1;
      }
      return undefined;
    },
    enabled: !!userId && options.enabled !== false,
    select: (data) => {
      // Извлекаем посты из ответа
      const posts = data.pages.flatMap(page => page?.data?.posts || []);
      return {
        pages: [posts], // Преобразуем в ожидаемый формат
        pageParams: data.pageParams,
        pagination: data.pages[0]?.data?.pagination
      };
    }
  });
};

export const useProjectPosts = (projectId) => {
  return useInfiniteQuery({
    queryKey: ['projectPosts', projectId],
    queryFn: ({ pageParam = 1 }) => getProjectPosts(projectId, pageParam),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination;
      if (pagination?.page < pagination?.pages) {
        return pagination.page + 1;
      }
      return undefined;
    },
    enabled: !!projectId,
    select: (data) => {
      const allPosts = data.pages.flatMap(page => page?.data?.posts || []);
      return {
        posts: allPosts,
        pageParams: data.pageParams,
        pagination: data.pages[0]?.data?.pagination
      };
    }
  });
};

export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries(['feed']);
      toast.success('Пост создан');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка создания поста');
    }
  });
};

export const useUpdatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, data }) => updatePost(postId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries(['feed']);
      queryClient.invalidateQueries(['post', data.data.id]);
      toast.success('Пост обновлен');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка обновления поста');
    }
  });
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries(['feed']);
      toast.success('Пост удален');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка удаления поста');
    }
  });
};