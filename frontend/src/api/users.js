import axiosInstance from './axios';

export const getProfile = (username) => {
  return axiosInstance.get(`/users/profile/${username}`);
};

export const updateProfile = (data) => {
  return axiosInstance.put('/users/profile', data);
};

export const uploadAvatar = (formData) => {
  return axiosInstance.post('/users/profile/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const addExperience = (data) => {
  return axiosInstance.post('/users/experience', data);
};

export const updateExperience = (id, data) => {
  return axiosInstance.put(`/users/experience/${id}`, data);
};

export const deleteExperience = (id) => {
  return axiosInstance.delete(`/users/experience/${id}`);
};

export const addSkills = (skills) => {
  return axiosInstance.post('/users/skills', { skills });
};

export const removeSkill = (skillId) => {
  return axiosInstance.delete(`/users/skills/${skillId}`);
};

export const followUser = (userId) => {
  return axiosInstance.post(`/users/follow/${userId}`);
};

export const unfollowUser = (userId) => {
  return axiosInstance.delete(`/users/follow/${userId}`);
};

export const getFollowers = (userId) => {
  return axiosInstance.get(`/users/followers/${userId}`);
};

export const getFollowing = (userId) => {
  return axiosInstance.get(`/users/following/${userId}`);
};

export const checkFollow = (userId) => {
  return axiosInstance.get(`/users/check-follow/${userId}`);
};