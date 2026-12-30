import { api } from './client';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.patch('/auth/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.patch('/auth/password', payload).then((r) => r.data),
};

export const boardApi = {
  list: (archived = false) =>
    api.get('/boards', { params: { archived } }).then((r) => r.data),
  create: (payload) => api.post('/boards', payload).then((r) => r.data),
  get: (boardId) => api.get(`/boards/${boardId}`).then((r) => r.data),
  update: (boardId, payload) => api.patch(`/boards/${boardId}`, payload).then((r) => r.data),
  remove: (boardId) => api.delete(`/boards/${boardId}`).then((r) => r.data),
  addMember: (boardId, payload) =>
    api.post(`/boards/${boardId}/members`, payload).then((r) => r.data),
  removeMember: (boardId, userId) =>
    api.delete(`/boards/${boardId}/members/${userId}`).then((r) => r.data),
  getActivity: (boardId) => api.get(`/boards/${boardId}/activity`).then((r) => r.data),
};

export const taskApi = {
  listByBoard: (boardId, params = {}) =>
    api.get(`/boards/${boardId}/tasks`, { params }).then((r) => r.data),
  create: (boardId, payload) =>
    api.post(`/boards/${boardId}/tasks`, payload).then((r) => r.data),
  myTasks: () => api.get('/tasks/my-tasks').then((r) => r.data),
  get: (taskId) => api.get(`/tasks/${taskId}`).then((r) => r.data),
  update: (taskId, payload) => api.patch(`/tasks/${taskId}`, payload).then((r) => r.data),
  move: (taskId, payload) => api.patch(`/tasks/${taskId}/move`, payload).then((r) => r.data),
  remove: (taskId) => api.delete(`/tasks/${taskId}`).then((r) => r.data),
};

export const commentApi = {
  list: (taskId) => api.get(`/tasks/${taskId}/comments`).then((r) => r.data),
  create: (taskId, content) =>
    api.post(`/tasks/${taskId}/comments`, { content }).then((r) => r.data),
  remove: (commentId) => api.delete(`/comments/${commentId}`).then((r) => r.data),
};

export const analyticsApi = {
  overview: () => api.get('/analytics/overview').then((r) => r.data),
};
