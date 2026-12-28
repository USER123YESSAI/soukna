import { api } from './api';

export const REPORT_REASONS = [
  { value: 'scam', label: 'Arnaque ou fraude suspectée' },
  { value: 'fake', label: 'Contrefaçon ou fausses photos' },
  { value: 'prohibited', label: 'Produit interdit ou dangereux' },
  { value: 'wrong_info', label: 'Prix ou description trompeuse' },
  { value: 'inappropriate', label: 'Contenu inapproprié' },
  { value: 'other', label: 'Autre motif' },
];

export const reportService = {
  reportProduct: (productId, payload) =>
    api.post(`/products/${productId}/report`, payload),
  getAdminReports: (params) => api.get('/admin/reports', { params }),
  updateAdminReport: (id, status) =>
    api.patch(`/admin/reports/${id}`, { status }),
};
