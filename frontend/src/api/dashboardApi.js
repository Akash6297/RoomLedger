import axiosClient from './axiosClient';

export const dashboardApi = {
  stats: (roomId) => axiosClient.get(`/rooms/${roomId}/dashboard/stats`).then((r) => r.data),
  analytics: (roomId) => axiosClient.get(`/rooms/${roomId}/dashboard/analytics`).then((r) => r.data),
  settlement: (roomId, params) => axiosClient.get(`/rooms/${roomId}/dashboard/settlement`, { params }).then((r) => r.data),
};
