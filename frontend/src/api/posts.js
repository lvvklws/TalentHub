import axiosInstance from './axios';

export const getFeed = (page = 1) => {
  return axiosInstance.get(`/posts/feed?page=${page}`);
};

export const getPost = (postId) => {
  return axiosInstance.get(`/posts/${postId}`);
};

export const createPost = (formData) => {
  return axiosInstance.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const updatePost = (postId, data) => {
  return axiosInstance.put(`/posts/${postId}`, data);
};

export const deletePost = (postId) => {
  return axiosInstance.delete(`/posts/${postId}`);
};

export const getUserPosts = (userId, page = 1) => {
  return axiosInstance.get(`/posts/user/${userId}?page=${page}`);
};

export const getProjectPosts = (projectId, page = 1) => {
  return axiosInstance.get(`/posts/project/${projectId}?page=${page}`);
};