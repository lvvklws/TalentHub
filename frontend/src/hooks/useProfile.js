import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getProfile, 
  updateProfile, 
  uploadAvatar,
  addExperience,
  updateExperience,
  deleteExperience,
  addSkills,
  removeSkill,
  followUser,
  unfollowUser
} from '../api/users';
import toast from 'react-hot-toast';

export const useProfile = (username) => {
  return useQuery({
    queryKey: ['profile', username],
    queryFn: () => getProfile(username),
    enabled: !!username,
    select: (data) => data.data
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (data) => {
      queryClient.invalidateQueries(['profile', data.data.username]);
      toast.success('Профиль обновлен');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка обновления профиля');
    }
  });
};

export const useUploadAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (data) => {
      // Получаем username из ответа или из контекста не нужен
      toast.success('Аватар обновлен');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка загрузки аватара');
    }
  });
};

export const useAddExperience = (username) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addExperience,
    onSuccess: () => {
      queryClient.invalidateQueries(['profile', username]);
      toast.success('Опыт добавлен');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка добавления опыта');
    }
  });
};

export const useUpdateExperience = (username) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateExperience(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['profile', username]);
      toast.success('Опыт обновлен');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка обновления опыта');
    }
  });
};

export const useDeleteExperience = (username) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteExperience,
    onSuccess: () => {
      queryClient.invalidateQueries(['profile', username]);
      toast.success('Опыт удален');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка удаления опыта');
    }
  });
};

export const useAddSkills = (username) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addSkills,
    onSuccess: () => {
      queryClient.invalidateQueries(['profile', username]);
      toast.success('Навыки добавлены');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка добавления навыков');
    }
  });
};

export const useRemoveSkill = (username) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeSkill,
    onSuccess: () => {
      queryClient.invalidateQueries(['profile', username]);
      toast.success('Навык удален');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка удаления навыка');
    }
  });
};

export const useFollowUser = (username) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: followUser,
    onSuccess: () => {
      // Инвалидируем кэш профиля, чтобы обновить isFollowing
      queryClient.invalidateQueries(['profile', username]);
      toast.success('Вы подписались');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка подписки');
    }
  });
};

export const useUnfollowUser = (username) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unfollowUser,
    onSuccess: () => {
      queryClient.invalidateQueries(['profile', username]);
      toast.success('Вы отписались');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка отписки');
    }
  });
};