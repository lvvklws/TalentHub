import axiosInstance from './axios';

export const register = async (userData) => {
  const response = await axiosInstance.post('/auth/register', userData);
  return response;
};

export const login = async (email, password) => {
  const response = await axiosInstance.post('/auth/login', { email, password });
  return response;
};