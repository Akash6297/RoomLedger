import axiosClient from './axiosClient';

export const roomApi = {
  list: () => axiosClient.get('/rooms').then((r) => r.data),
  get: (roomId) => axiosClient.get(`/rooms/${roomId}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/rooms', payload).then((r) => r.data),
  update: (roomId, payload) => axiosClient.put(`/rooms/${roomId}`, payload).then((r) => r.data),
  remove: (roomId) => axiosClient.delete(`/rooms/${roomId}`).then((r) => r.data),
  join: (inviteCode) => axiosClient.post('/rooms/join', { inviteCode }).then((r) => r.data),
  addMember: (roomId, displayName) => axiosClient.post(`/rooms/${roomId}/members`, { displayName }).then((r) => r.data),
  removeMember: (roomId, memberId) => axiosClient.delete(`/rooms/${roomId}/members/${memberId}`).then((r) => r.data),
  regenerateInvite: (roomId) => axiosClient.post(`/rooms/${roomId}/invite/regenerate`).then((r) => r.data),
};
