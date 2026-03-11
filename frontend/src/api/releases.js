import axiosInstance from './axios';

export const getProjectReleases = (projectId, page = 1) => {
  return axiosInstance.get(`/releases/${projectId}?page=${page}`);
};

export const createRelease = (projectId, formData) => {
  return axiosInstance.post(`/releases/${projectId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const downloadRelease = (releaseId) => {
  return axiosInstance.get(`/releases/download/${releaseId}`, {
    responseType: 'blob'
  });
};

export const deleteRelease = (releaseId) => {
  return axiosInstance.delete(`/releases/${releaseId}`);
};