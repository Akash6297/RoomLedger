import axiosClient from './axiosClient';

export const settingsApi = {
  get: (roomId) => axiosClient.get(`/rooms/${roomId}/settings`).then((r) => r.data),
  update: (roomId, payload) => axiosClient.put(`/rooms/${roomId}/settings`, payload).then((r) => r.data),
  backup: (roomId) => axiosClient.get(`/rooms/${roomId}/admin/backup`, { responseType: 'blob' }).then((r) => r.data),
  restore: (roomId, file) => {
    const form = new FormData();
    form.append('backupFile', file);
    return axiosClient
      .post(`/rooms/${roomId}/admin/restore`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
};
