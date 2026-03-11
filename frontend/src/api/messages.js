import axiosInstance from './axios';

export const getConversations = () => {
  return axiosInstance.get('/messages/conversations');
};

export const getMessages = (userId, page = 1) => {
  return axiosInstance.get(`/messages/${userId}?page=${page}`);
};

export const sendMessage = (userId, content) => {
  return axiosInstance.post(`/messages/${userId}`, { content });
};

export const deleteMessage = (messageId) => {
  return axiosInstance.delete(`/messages/${messageId}`);
};