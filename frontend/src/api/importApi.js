import axiosClient from './axiosClient';

export const importApi = {
  preview: (roomId, file) => {
    const form = new FormData();
    form.append('chatFile', file);
    return axiosClient
      .post(`/rooms/${roomId}/import/preview`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  confirm: (roomId, payload) => axiosClient.post(`/rooms/${roomId}/import/confirm`, payload).then((r) => r.data),
  history: (roomId) => axiosClient.get(`/rooms/${roomId}/import/history`).then((r) => r.data),
};
