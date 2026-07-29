import axiosClient from './axiosClient';

export const expenseApi = {
  list: (roomId, params) => axiosClient.get(`/rooms/${roomId}/expenses`, { params }).then((r) => r.data),
  create: (roomId, payload) => axiosClient.post(`/rooms/${roomId}/expenses`, payload).then((r) => r.data),
  update: (roomId, expenseId, payload) => axiosClient.put(`/rooms/${roomId}/expenses/${expenseId}`, payload).then((r) => r.data),
  remove: (roomId, expenseId) => axiosClient.delete(`/rooms/${roomId}/expenses/${expenseId}`).then((r) => r.data),
  resetMonth: (roomId, month) => axiosClient.post(`/rooms/${roomId}/expenses/reset-month`, { month }).then((r) => r.data),
  categories: (roomId) => axiosClient.get(`/rooms/${roomId}/expenses/categories/all`).then((r) => r.data),
  createCategory: (roomId, payload) => axiosClient.post(`/rooms/${roomId}/expenses/categories`, payload).then((r) => r.data),
};
