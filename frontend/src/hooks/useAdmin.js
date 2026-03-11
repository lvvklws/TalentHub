import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getUsers,
  blockUser,
  unblockUser,
  changeUserRole,
  getReports,
  processReport,
  deletePostModeration,
  getStatistics,
  getModerationLogs
} from '../api/admin';
import toast from 'react-hot-toast';

// ===== Пользователи =====
export const useUsers = (page = 1, filters = {}) => {
  return useQuery({
    queryKey: ['admin', 'users', page, filters],
    queryFn: () => getUsers(page, filters),
    select: (data) => data.data
  });
};

export const useBlockUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }) => blockUser(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      toast.success('Пользователь заблокирован');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка блокировки');
    }
  });
};

export const useUnblockUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unblockUser,
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      toast.success('Пользователь разблокирован');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка разблокировки');
    }
  });
};

export const useChangeUserRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }) => changeUserRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      toast.success('Роль пользователя изменена');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка изменения роли');
    }
  });
};

// ===== Жалобы =====
export const useReports = (page = 1, status = 'pending', type = null) => {
  return useQuery({
    queryKey: ['admin', 'reports', page, status, type],
    queryFn: () => getReports(page, status, type),
    select: (data) => data.data
  });
};

export const useProcessReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reportId, action, moderatorNote }) => 
      processReport(reportId, action, moderatorNote),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'reports']);
      toast.success('Жалоба обработана');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка обработки жалобы');
    }
  });
};

// ===== Статистика и логи =====
export const useStatistics = () => {
  return useQuery({
    queryKey: ['admin', 'statistics'],
    queryFn: getStatistics,
    select: (data) => data.data
  });
};

export const useModerationLogs = (page = 1, action = null) => {
  return useQuery({
    queryKey: ['admin', 'logs', page, action],
    queryFn: () => getModerationLogs(page, action),
    select: (data) => data.data
  });
};