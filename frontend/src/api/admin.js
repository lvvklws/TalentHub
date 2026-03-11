import axiosInstance from './axios';

// ===== Управление пользователями =====
export const getUsers = (page = 1, filters = {}) => {
  const params = new URLSearchParams({
    page,
    ...filters
  });
  return axiosInstance.get(`/admin/users?${params}`);
};

export const blockUser = (userId, data) => {
  return axiosInstance.post(`/admin/users/${userId}/block`, data);
};

export const unblockUser = (userId) => {
  return axiosInstance.post(`/admin/users/${userId}/unblock`);
};

export const changeUserRole = (userId, role) => {
  return axiosInstance.put(`/admin/users/${userId}/role`, { role });
};

// ===== Управление жалобами =====
export const createReport = (data) => {
  return axiosInstance.post('/admin/reports', data);
};

export const getReports = (page = 1, status = 'pending', type = null) => {
  const params = new URLSearchParams({ page, status });
  if (type) params.append('type', type);
  return axiosInstance.get(`/admin/reports?${params}`);
};

export const processReport = (reportId, action, moderatorNote) => {
  return axiosInstance.put(`/admin/reports/${reportId}/process`, { action, moderatorNote });
};

// ===== Модерация контента =====
export const deletePostModeration = (postId, reason) => {
  return axiosInstance.delete(`/admin/posts/${postId}`, { data: { reason } });
};

// ===== Статистика и логи =====
export const getStatistics = () => {
  return axiosInstance.get('/admin/statistics');
};

export const getModerationLogs = (page = 1, action = null) => {
  const params = new URLSearchParams({ page });
  if (action) params.append('action', action);
  return axiosInstance.get(`/admin/logs?${params}`);
};