import axiosInstance from './axios';

export const togglePostLike = (postId) => {
  return axiosInstance.post(`/likes/post/${postId}`);
};

export const toggleCommentLike = (commentId) => {
  return axiosInstance.post(`/likes/comment/${commentId}`);
};

export const toggleReleaseLike = (releaseId) => {
  return axiosInstance.post(`/likes/release/${releaseId}`);
};