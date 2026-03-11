import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  getProjectReleases, 
  createRelease, 
  downloadRelease, 
  deleteRelease 
} from '../api/releases';
import toast from 'react-hot-toast';

export const useProjectReleases = (projectId) => {
  return useInfiniteQuery({
    queryKey: ['releases', projectId],
    queryFn: ({ pageParam = 1 }) => getProjectReleases(projectId, pageParam),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination;
      if (pagination?.page < pagination?.pages) {
        return pagination.page + 1;
      }
      return undefined;
    },
    enabled: !!projectId,
    select: (data) => {
      // Извлекаем все релизы из всех страниц
      const allReleases = data.pages.flatMap(page => page?.data?.releases || []);
      return {
        releases: allReleases,
        pageParams: data.pageParams,
        pagination: data.pages[0]?.data?.pagination
      };
    }
  });
};

export const useCreateRelease = (projectId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => createRelease(projectId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries(['releases', projectId]);
      queryClient.invalidateQueries(['project', projectId]);
      toast.success('Релиз создан');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка создания релиза');
    }
  });
};

export const useDownloadRelease = () => {
  return useMutation({
    mutationFn: downloadRelease,
    onError: (error) => {
      toast.error('Ошибка скачивания файла');
    }
  });
};

export const useDeleteRelease = (projectId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRelease,
    onSuccess: () => {
      queryClient.invalidateQueries(['releases', projectId]);
      toast.success('Релиз удален');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка удаления релиза');
    }
  });
};