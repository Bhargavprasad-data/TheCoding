import api from './api';

const submissionService = {
  // Submit code
  submitCode: async (submissionData) => {
    const response = await api.post('/submissions', submissionData);
    return response.data;
  },

  // Run code
  runCode: async (runData) => {
    const response = await api.post('/submissions/run', runData);
    return response.data;
  },

  // Get user submissions
  getUserSubmissions: async (params = {}) => {
    const response = await api.get('/submissions', { params });
    return response.data;
  },

  // Get recent submissions
  getRecentSubmissions: async () => {
    const response = await api.get('/submissions/recent');
    return response.data;
  },

  // Get submission by ID
  getSubmission: async (id) => {
    const response = await api.get(`/submissions/${id}`);
    return response.data;
  },

  // Get problem submissions
  getProblemSubmissions: async (problemId) => {
    const response = await api.get(`/problems/${problemId}/submissions`);
    return response.data;
  },

  // Get contest submissions
  getContestSubmissions: async (contestId) => {
    const response = await api.get(`/contests/${contestId}/submissions`);
    return response.data;
  },

  // Delete submission (admin only)
  deleteSubmission: async (id) => {
    const response = await api.delete(`/submissions/${id}`);
    return response.data;
  }
};

export default submissionService;
