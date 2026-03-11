import axiosInstance from './axios';

export const getProjects = (page = 1) => {
  return axiosInstance.get(`/search/projects?page=${page}`);
};

export const getProject = (projectId) => {
  return axiosInstance.get(`/projects/${projectId}`);
};

export const getUserProjects = (userId, page = 1) => {
  return axiosInstance.get(`/projects/user/${userId}?page=${page}`);
};

export const createProject = (formData) => {
  return axiosInstance.post('/projects', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const updateProject = (projectId, formData) => {
  return axiosInstance.put(`/projects/${projectId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const deleteProject = (projectId) => {
  return axiosInstance.delete(`/projects/${projectId}`);
};