import axiosInstance from './axios';

export const globalSearch = (query, type = 'all', page = 1) => {
  return axiosInstance.get(`/search?q=${encodeURIComponent(query)}&type=${type}&page=${page}`);
};

export const searchUsers = (query) => {
  return axiosInstance.get(`/search/users?q=${encodeURIComponent(query)}`);
};

export const searchProjects = (query) => {
  return axiosInstance.get(`/search/projects?q=${encodeURIComponent(query)}`);
};