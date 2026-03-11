import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  getProjects, 
  getProject, 
  getUserProjects, 
  createProject, 
  updateProject, 
  deleteProject 
} from '../api/projects';
import toast from 'react-hot-toast';

export const useProjects = () => {
  return useInfiniteQuery({
    queryKey: ['projects'],
    queryFn: ({ pageParam = 1 }) => getProjects(pageParam),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination;
      if (pagination?.page < pagination?.pages) {
        return pagination.page + 1;
      }
      return undefined;
    },
    select: (data) => ({
      pages: data.pages.map(page => page?.data?.projects || []),
      pageParams: data.pageParams,
    })
  });
};

export const useProject = (projectId) => {
  return useQuery({
    queryKey: ['project', projectId],
    queryFn: () => getProject(projectId),
    enabled: !!projectId,
    select: (data) => data.data
  });
};

export const useUserProjects = (userId, options = {}) => {
  return useInfiniteQuery({
    queryKey: ['userProjects', userId],
    queryFn: ({ pageParam = 1 }) => getUserProjects(userId, pageParam),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination;
      if (pagination?.page < pagination?.pages) {
        return pagination.page + 1;
      }
      return undefined;
    },
    enabled: !!userId && options.enabled !== false,
    select: (data) => ({
      pages: data.pages.flatMap(page => page?.data?.projects || []),
      pageParams: data.pageParams,
    })
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
      toast.success('Проект создан');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка создания проекта');
    }
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, data }) => updateProject(projectId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries(['project', data.data.id]);
      queryClient.invalidateQueries(['projects']);
      queryClient.invalidateQueries(['userProjects']);
      toast.success('Проект обновлен');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка обновления проекта');
    }
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
      queryClient.invalidateQueries(['userProjects']);
      toast.success('Проект удален');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка удаления проекта');
    }
  });
};