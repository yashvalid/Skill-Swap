import api from './api';

export const userService = {
  register: (data) => api.post('/users/register', data),
  login: (data) => api.post('/users/login', data),
  logout: () => api.post('/users/logout'),
  getProfile: () => api.get('/users/profile'),
  getAllUsers: () => api.get('/users/all-users'),
  getUserById: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/update-profile', data),
  uploadProfilePicture: (formData) =>
    api.post('/users/profile-picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteProfilePicture: () => api.delete('/users/profile-picture'),
  deleteAccount: () => api.delete('/users/account'),
  rateUser: (id, ratingData) => api.post(`/users/rate/${id}`, ratingData),
};
