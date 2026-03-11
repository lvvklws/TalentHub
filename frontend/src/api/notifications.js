import axiosInstance from './axios';

export const getNotifications = (page = 1, unreadOnly = false) => {
  return axiosInstance.get(`/notifications?page=${page}&unreadOnly=${unreadOnly}`);
};

export const markAsRead = (notificationId) => {
  return axiosInstance.put(`/notifications/${notificationId}/read`);
};

export const markAllAsRead = () => {
  return axiosInstance.put('/notifications/read-all');
};

export const deleteNotification = (notificationId) => {
  return axiosInstance.delete(`/notifications/${notificationId}`);
};