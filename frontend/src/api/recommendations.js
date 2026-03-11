import axiosInstance from './axios';

export const getRecommendedProjects = () => {
  return axiosInstance.get('/recommendations/projects');
};

export const getPopularProjects = () => {
  return axiosInstance.get('/projects/popular');
};

export const getRecentProjects = () => {
  return axiosInstance.get('/projects/recent');
};