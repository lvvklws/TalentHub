import axiosInstance from './axios';

export const getPostComments = (postId, page = 1) => {
  return axiosInstance.get(`/comments/${postId}?page=${page}`);
};

export const addComment = (postId, content, parentId = null) => {
  return axiosInstance.post(`/comments/${postId}`, { content, parentId });
};

export const updateComment = (commentId, content) => {
  return axiosInstance.put(`/comments/${commentId}`, { content });
};

export const deleteComment = (commentId) => {
  return axiosInstance.delete(`/comments/${commentId}`);
};