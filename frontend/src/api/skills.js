import axiosInstance from './axios';

export const getSkills = () => {
  return axiosInstance.get('/skills');
};

export const searchSkills = (query) => {
  return axiosInstance.get(`/skills/search?q=${query}`);
};