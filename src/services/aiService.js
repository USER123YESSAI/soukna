import { api } from './api';

export const aiService = {
  generateListing: (notes) => api.post('/ai/generate-listing', { notes }),
};
