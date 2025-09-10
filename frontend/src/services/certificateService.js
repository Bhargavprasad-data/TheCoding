import api from './api';

const certificateService = {
  // Get user certificates
  getCertificates: async (params = {}) => {
    const response = await api.get('/certificates', { params });
    return response.data;
  },

  // Get single certificate
  getCertificate: async (id) => {
    const response = await api.get(`/certificates/${id}`);
    return response.data;
  },

  // Verify certificate
  verifyCertificate: async (code) => {
    const response = await api.get(`/certificates/verify/${code}`);
    return response.data;
  },

  // Download certificate
  downloadCertificate: async (id) => {
    const response = await api.get(`/certificates/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Generate certificate
  generateCertificate: async (moduleData) => {
    const response = await api.post('/certificates/generate', moduleData);
    return response.data;
  },

  // Get certificate templates
  getTemplates: async () => {
    const response = await api.get('/certificates/templates');
    return response.data;
  },

  // Create certificate template (admin only)
  createTemplate: async (templateData) => {
    const response = await api.post('/certificates/templates', templateData);
    return response.data;
  },

  // Update certificate template (admin only)
  updateTemplate: async (id, templateData) => {
    const response = await api.put(`/certificates/templates/${id}`, templateData);
    return response.data;
  },

  // Delete certificate template (admin only)
  deleteTemplate: async (id) => {
    const response = await api.delete(`/certificates/templates/${id}`);
    return response.data;
  }
};

export default certificateService;
