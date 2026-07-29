import axiosClient from './axiosClient';

const download = async (url, filename) => {
  const response = await axiosClient.get(url, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};

export const reportApi = {
  downloadCsv: (roomId) => download(`/rooms/${roomId}/reports/csv`, `roomledger-expenses-${roomId}.csv`),
  downloadExcel: (roomId) => download(`/rooms/${roomId}/reports/excel`, `roomledger-report-${roomId}.xlsx`),
  downloadPdf: (roomId) => download(`/rooms/${roomId}/reports/pdf`, `roomledger-report-${roomId}.pdf`),
};
